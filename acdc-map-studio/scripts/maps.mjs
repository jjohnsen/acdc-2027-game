import { execFileSync } from 'node:child_process'
import { claimWatcher } from './watcher.mjs'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdtempSync, readFileSync, renameSync, rmSync, watch, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const studio = resolve(import.meta.dirname, '..')
const game = resolve(studio, '../acdc-rpgjs-game')
const gameRequire = createRequire(join(game, 'package.json'))
const { TiledParser } = await import(pathToFileURL(gameRequire.resolve('@canvasengine/tiled')))
const tiled = process.env.TILED_EXE || (process.platform === 'win32'
  ? 'C:/Program Files/Tiled/tiled.exe' : 'tiled')

function check(condition, message) {
  if (!condition) throw new Error(message)
}

// The allowlist also defines which files in the shared game folder we own.
function sources(root) {
  const files = new Map()
  const config = join(root, 'maps.config.json')
  files.set(config, readFileSync(config))
  const { maps, tilesets, images } = JSON.parse(files.get(config))
  for (const [dir, names, ext] of [
    ['maps', maps, '.tmj'], ['tilesets', tilesets, '.tsj'], ['assets', images, '']
  ]) {
    check(Array.isArray(names) && names.length, 'Missing list for ' + dir)
    const seen = new Set()
    for (const name of names) {
      const validName = ext ? /^[\w-]+$/ : /^[\w-]+\.png$/
      check(typeof name === 'string' && validName.test(name), 'Invalid name in ' + dir + ': ' + name)
      check(!seen.has(name.toLowerCase()), 'Duplicate name in ' + dir + ': ' + name)
      seen.add(name.toLowerCase())
      const file = join(root, dir, name + ext)
      check(lstatSync(file).isFile(), 'Expected a regular file: ' + file)
      files.set(file, readFileSync(file))
    }
  }
  return { files, maps, tilesets, images }
}

function exportXml(kind, source, target) {
  execFileSync(tiled, ['--export-' + kind, source, target], { windowsHide: true, timeout: 30000 })
  return readFileSync(target, 'utf8').replaceAll('\r\n', '\n')
}

function stage(root, temp, { files, maps, tilesets, images }) {
  const outputs = new Map()
  const names = new Map()
  const runtimeTilesByPath = new Map()
  for (const name of images) {
    const path = join(root, 'assets', name)
    const bytes = files.get(path)
    check(bytes.length >= 45 && bytes.readBigUInt64BE() === 0x89504e470d0a1a0an &&
      bytes.readBigUInt64BE(bytes.length - 8) === 0x49454e44ae426082n, 'Invalid or incomplete PNG: ' + path)
    names.set(path, name)
    outputs.set(name, bytes)
  }

  // Tiled keeps the original references relative to the staging directory.
  // Rewrite only generated source attributes, never user-defined properties.
  function localReference(tag, reference) {
    const name = names.get(resolve(temp, reference))
    check(name, 'Unlisted dependency: ' + reference + ' (check maps.config.json)')
    return tag.replace('source="' + reference + '"', 'source="' + name + '"')
  }

  for (const id of tilesets) {
    const path = join(root, 'tilesets', id + '.tsj')
    const sourceBytes = files.get(path)
    const source = JSON.parse(sourceBytes)
    const image = names.get(resolve(root, 'tilesets', source.image ?? ''))
    check(image, id + ': expected a configured PNG atlas')
    const png = outputs.get(image)
    check(png.readUInt32BE(16) === source.imagewidth && png.readUInt32BE(20) === source.imageheight,
      id + ': PNG dimensions differ from the TSJ. Update the tileset in Tiled.')
    const name = id + '.tsx'
    // CanvasEngine caches tileset metadata by name across map publications.
    const revision = createHash('sha256').update(sourceBytes).digest('hex').slice(0, 16)
    const runtimeName = `${source.name} [${revision}]`
    const exportSource = join(temp, id + '.tsj')
    writeFileSync(exportSource, JSON.stringify({ ...source, name: runtimeName }))
    const xml = exportXml('tileset', exportSource, join(temp, name))
      .replace(/<image\b[^>]*?\bsource="([^"]+)"/g, localReference)
    const parsed = new TiledParser(xml).parseTileset()
    check(parsed.name === runtimeName && parsed.image?.source === image &&
      parsed.tilecount === source.tilecount, id + ': TSX mismatch')
    const parsedTiles = new Map(parsed.tiles.map(tile => [tile.id, tile]))
    const runtimeTiles = new Map()
    for (const tile of source.tiles ?? []) {
      const runtime = tile.properties?.find(property => property.name === 'runtimeTile')
      if (runtime) {
        const from = parsedTiles.get(tile.id)?.properties
        const to = parsedTiles.get(runtime.value)?.properties
        check(runtime.type === 'int' && Number.isInteger(runtime.value) &&
          runtime.value >= 0 && runtime.value < source.tilecount && runtime.value !== tile.id &&
          from?.collision === true && to?.collision === true && from.z === to.z,
        id + ': runtimeTile on tile ' + tile.id + ' must reference a different blocking tile at the same z')
        runtimeTiles.set(tile.id, runtime.value)
      }
      const flag = tile.properties?.find(property => property.name === 'collision')
      if (!flag) continue
      check(flag.type === 'bool' && typeof flag.value === 'boolean',
        id + ': collision on tile ' + tile.id + ' must be a Boolean')
      check(parsedTiles.get(tile.id)?.properties?.collision === flag.value,
        id + ': collision changed during TSX export on tile ' + tile.id)
    }
    runtimeTilesByPath.set(path, runtimeTiles)
    names.set(path, name)
    outputs.set(name, Buffer.from(xml))
  }

  for (const id of maps) {
    const path = join(root, 'maps', id + '.tmj')
    const source = JSON.parse(files.get(path))
    check(source.orientation === 'orthogonal' && !source.infinite, id + ': expected a finite orthogonal map')
    const layers = source.layers
    const events = layers.filter(l => l.name === 'Events')
    check(events.length === 1 && events[0].type === 'objectgroup' && events[0].opacity !== 0,
      id + ': expected one Events object layer with nonzero opacity')
    check(layers.some(l => l.name === 'Ground' && l.type === 'tilelayer'), id + ': missing Ground tile layer')
    check(layers.every(l => ['objectgroup', 'tilelayer'].includes(l.type)), id + ': unsupported layer type')
    const tilesetPaths = source.tilesets.map(t => resolve(root, 'maps', t.source ?? ''))
    const refs = tilesetPaths.map(path => names.get(path))
    check(refs.length && refs.every(name => name?.endsWith('.tsx')), id + ': expected configured external tilesets')

    const runtimeGids = new Map()
    for (const [index, tilesetPath] of tilesetPaths.entries()) {
      const firstgid = source.tilesets[index].firstgid
      for (const [from, to] of runtimeTilesByPath.get(tilesetPath)) {
        runtimeGids.set(firstgid + from, firstgid + to)
      }
    }
    let exportSource = path
    if (runtimeGids.size) {
      for (const layer of layers.filter(layer => layer.type === 'tilelayer')) {
        check(Array.isArray(layer.data), id + ': runtimeTile requires uncompressed JSON tile layers')
        layer.data = layer.data.map(rawGid => {
          const gid = rawGid & 0x0fffffff
          const changed = runtimeGids.get(gid)
          return changed === undefined ? rawGid : (rawGid - gid + changed) >>> 0
        })
      }
      // The staging directory and maps/ both sit directly under the Studio root.
      exportSource = join(temp, id + '.tmj')
      writeFileSync(exportSource, JSON.stringify(source))
    }

    const name = id + '.tmx'
    const xml = exportXml('map', exportSource, join(temp, name))
      .replace(/<tileset\b[^>]*?\bsource="([^"]+)"/g, localReference)
      .replace(/<objectgroup\b[^>]*\bname="Events"[^>]*>/g, tag => tag.replace(' visible="0"', ''))
    const parsed = new TiledParser(xml).parseMap()
    check(parsed.width === source.width && parsed.height === source.height &&
      parsed.tilewidth === source.tilewidth && parsed.tileheight === source.tileheight &&
      parsed.tilesets.length === refs.length && parsed.tilesets.every((t, i) =>
        t.source === refs[i] && t.firstgid === source.tilesets[i].firstgid), id + ': TMX geometry or references changed')
    check(parsed.layers.length === layers.length && parsed.layers.every((layer, i) => {
      const original = layers[i]
      if (layer.name !== original.name || (layer.name === 'Events' && layer.visible === false)) return false
      if (original.type === 'objectgroup') return (layer.objects?.length ?? 0) === original.objects.length
      return layer.data?.length === source.width * source.height &&
        (!Array.isArray(original.data) || original.data.every((value, index) => layer.data[index] === value))
    }), id + ': RPGJS could not read all map layers correctly')
    outputs.set(name, Buffer.from(xml))
  }
  return outputs
}

// Write dependencies before maps. Prepare all replacements first and roll
// back earlier renames if Windows refuses a later one (e.g. a file lock).
function publish(temp, output, outputs, checkOnly) {
  const changes = []
  for (const [name, bytes] of outputs) {
    const target = join(output, name)
    const staged = join(temp, name)
    const backup = staged + '.bak'
    if (existsSync(target)) {
      check(lstatSync(target).isFile(), 'Cannot replace ' + target)
      const prior = readFileSync(target)
      if (bytes.equals(prior)) continue
      writeFileSync(backup, prior)
    }
    writeFileSync(staged, bytes)
    changes.push({ staged, target, backup })
  }
  const applied = []
  if (!checkOnly) {
    try {
      for (const change of changes) {
        renameSync(change.staged, change.target)
        applied.push(change)
      }
    } catch (error) {
      for (const { target, backup } of applied.reverse()) {
        if (existsSync(backup)) renameSync(backup, target)
        else rmSync(target)
      }
      throw error
    }
  }
  return changes.map(({ target }) => basename(target))
}

export function syncMaps({ root = studio, output = join(game, 'src/tiled'), checkOnly = false } = {}) {
  const inputs = sources(root)
  const temp = mkdtempSync(join(root, '.tiled-export-'))
  try {
    const outputs = stage(root, temp, inputs)
    for (const [path, bytes] of inputs.files) {
      check(bytes.equals(readFileSync(path)), 'Changed during export: ' + path)
    }
    return publish(temp, output, outputs, checkOnly)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

export function watchMaps(root, run) {
  let timer
  const watchers = ['', 'maps', 'tilesets', 'assets'].map(dir =>
    watch(join(root, dir), (_, name) => {
      if (name && !(dir ? /\.(tmj|tsj|png)$/i.test(name) : name === 'maps.config.json')) return
      clearTimeout(timer)
      timer = setTimeout(run, 300)
    }))
  run()
  return () => {
    clearTimeout(timer)
    watchers.forEach(w => w.close())
  }
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const watching = process.argv.includes('--watch')
  const checkOnly = process.argv.includes('--check')
  function run() {
    try {
      const changes = syncMaps({ checkOnly })
      const action = checkOnly ? 'Validated. Would update' : 'Updated'
      console.log('[maps]', changes.length ? action + ': ' + changes.join(', ') : 'Valid and up to date')
    } catch (error) {
      console.error('[maps]', error.message)
      if (!watching) process.exitCode = 1
    }
  }
  if (watching) {
    if (!claimWatcher()) {
      console.log('[maps] A watcher is already running for this checkout.')
      process.exit(0)
    }
    console.log('[maps] Watching maps, tilesets, assets and maps.config.json')
    watchMaps(studio, run)
  } else run()
}
