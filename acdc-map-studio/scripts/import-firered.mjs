import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual, parseArgs } from 'node:util'
import { buildAtlas, tiled, z } from './firered-atlas.mjs'
import { publish } from './publish.mjs'

const studio = resolve(import.meta.dirname, '..')
const json = path => JSON.parse(readFileSync(path, 'utf8'))
const words = name => name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2').replaceAll('_', ' ')
const blocked = block => Boolean(block & 0xc00) || block >>> 12 === 1

function initialEvents(source, width, height, blocks) {
  const objects = []
  const names = new Set()
  function add(type, name, { x, y }, properties = {}, offsetY = 0) {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= width || y < 0 || y >= height) {
      throw new Error('Invalid position for ' + name)
    }
    const base = name
    for (let n = 2; names.has(name); n++) name = base + n
    names.add(name)
    const point = { id: objects.length + 1, type, name, point: true, visible: true, rotation: 0,
      x: x * 16 + 2, y: y * 16 + 2 + offsetY, height: 0, width: 0 }
    const props = Object.entries(properties).filter(([, v]) => v != null)
    if (props.length) point.properties = props.map(([key, value]) => ({ name: key, type: 'string', value: String(value) }))
    objects.push(point)
  }

  if (source.name === 'ViridianCity') {
    // Match the ACDC server's named interactions, including the Route 1 seam.
    const sign = key => source.bg_events.find(e => e.script === 'ViridianCity_EventScript_' + key)
    const door = key => source.warp_events.find(e => e.dest_map === 'MAP_VIRIDIAN_CITY_' + key)
    const npc = key => source.object_events.find(e => e.script === 'ViridianCity_EventScript_' + key)
    add('Sign', 'ViridianSign', sign('CitySign'))
    add('Sign', 'GymSign', sign('GymSign'))
    add('Sign', 'SchoolDoor', door('SCHOOL'))
    const mart = door('MART')
    // Offset both points so the trigger extends past the door and the return clears it.
    add('Warp', 'MartDoor', mart, { dest_map: 'viridian-city-mart', dest_warp_id: 'start' }, 4)
    add('Sign', 'CenterDoor', door('POKEMON_CENTER_1F'))
    add('Spawn', 'start', { x: 23, y: 37 })
    add('NPC', 'CityGuide', npc('Woman'))
    add('NPC', 'Gardener', npc('Youngster'))
    for (let x = 22; x <= 25; x++) {
      add('Warp', 'Route1Exit' + x, { x, y: height - 1 }, { dest_map: 'pallet-town', dest_warp_id: 'Route1Return' })
    }
    add('Sign', 'NorthTips', sign('TrainerTips1'))
    add('Sign', 'SouthTips', sign('TrainerTips2'))
    add('Sign', 'GymDoor', door('GYM'))
    add('Sign', 'HouseDoor', door('HOUSE'))
    add('Spawn', 'MartReturn', { x: mart.x, y: mart.y + 1 }, {}, 4)
  } else if (source.name === 'ViridianCity_Mart') {
    const [clerk, youngster, woman] = source.object_events
    add('NPC', clerk.local_id, clerk)
    add('NPC', 'MartYoungster', youngster)
    add('NPC', 'MartShopper', woman)
    add('Sign', 'MartCounter', { x: clerk.x + 1, y: clerk.y })
    for (const exit of source.warp_events) {
      add('Warp', 'MartExit' + exit.x, exit, { dest_map: 'viridian-city', dest_warp_id: 'MartReturn' }, 20)
    }
    add('Spawn', 'start', { x: 4, y: 6 })
    add('Sign', 'MartTerminal', { x: 3, y: 2 })
    add('Sign', 'StorageShelf', { x: 7, y: 4 })
    add('Sign', 'ComputeShelf', { x: 7, y: 5 })
    add('Sign', 'QueueShelf', { x: 7, y: 6 })
  } else {
    for (const e of source.object_events) {
      // Clones project a neighboring map's actor into FireRed's off-map border.
      if (e.type === 'clone' && (e.x < 0 || e.x >= width || e.y < 0 || e.y >= height)) continue
      add('NPC', e.local_id || e.script || e.target_local_id || 'Object', e, { graphics_id: e.graphics_id })
    }
    for (const e of source.warp_events) add('Warp', e.dest_map, e, { dest_map: e.dest_map, dest_warp_id: e.dest_warp_id })
    for (const e of source.bg_events) add(e.type === 'sign' ? 'Sign' : 'Trigger', e.script || e.type, e)
    for (const e of source.coord_events) add('Trigger', e.script || e.type, e)
    const occupied = new Set(objects.map(o => (o.y - 2) / 16 * width + (o.x - 2) / 16))
    const index = blocks.findIndex((block, i) => !blocked(block) && !occupied.has(i) &&
      i >= width && i < width * (height - 1) && i % width > 0 && i % width < width - 1)
    if (index < 0) throw new Error('No clear spawn tile')
    add('Spawn', 'start', { x: index % width, y: Math.floor(index / width) })
  }
  return objects
}

function buildMap(id, source, layout, blocks, atlas, prior) {
  const { width, height } = layout
  const base = { visible: true, opacity: 1, x: 0, y: 0 }
  const layer = (id, name, tile) => ({
    ...base, id, name, type: 'tilelayer', width, height, data: blocks.map(block => tile(block & 1023, block))
  })
  const top = name => n => atlas.tops.get(n) === name ? atlas.offset + n + 1 : 0
  const layers = [
    layer(1, 'Ground', n => n + 1),
    layer(2, 'Details', top('Details')),
    { ...base, id: 3, name: 'Events', type: 'objectgroup', draworder: 'topdown' },
    { ...layer(4, 'Foreground', top('Foreground')), properties: [z(0)] },
    { ...layer(5, 'Collision', (_, block) => blocked(block) ? atlas.overlay + 1 : 0), opacity: 0.5, properties: [z(-1)] }
  ]
  if (prior) {
    if (prior.width !== width || prior.height !== height || prior.layers.length !== layers.length ||
      layers.some((l, i) => prior.layers[i].name !== l.name || prior.layers[i].type !== l.type || prior.layers[i].id !== l.id)) {
      throw new Error('Incompatible Studio layout. Import to a separate directory with --out.')
    }
    layers[2] = prior.layers[2]
  } else layers[2].objects = initialEvents(source, width, height, blocks)
  if (source.name === 'ViridianCity_Mart') {
    // The lowered exit triggers sit in the otherwise solid bottom wall.
    for (const point of layers[2].objects.filter(o => o.name.startsWith('MartExit'))) {
      layers[4].data[Math.floor(point.y / 16) * width + Math.floor(point.x / 16)] = 0
    }
  }
  return {
    ...tiled, type: 'map', compressionlevel: -1, width, height, infinite: false, orientation: 'orthogonal',
    renderorder: 'right-down', nextlayerid: 6, nextobjectid: prior?.nextobjectid ?? layers[2].objects.length + 1,
    tilesets: [{ firstgid: 1, source: '../tilesets/' + id + '.tsj' }], layers
  }
}

export function importFireRed(name, { root = studio, reference = join(studio, 'reference/pokefirered'),
  check = false, replace = false } = {}) {
  if (typeof name !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) throw new Error('Expected a FireRed map folder name')
  const data = join(reference, 'data')
  if (!existsSync(join(data, 'layouts/layouts.json'))) throw new Error('Missing FireRed source in ' + reference)
  const path = join(data, 'maps', name, 'map.json')
  if (!existsSync(path)) throw new Error('Unknown FireRed map ' + name)
  const source = json(path)
  const layout = json(join(data, 'layouts/layouts.json')).layouts.find(l => l.id === source.layout)
  const mart = layout?.primary_tileset === 'gTileset_Building' && layout.secondary_tileset === 'gTileset_Mart'
  if ((!mart && layout?.primary_tileset !== 'gTileset_General') || !/^gTileset_[A-Za-z0-9_]+$/.test(layout.secondary_tileset)) {
    throw new Error('Expected a General outdoor map or a Mart interior')
  }
  if (!/^data\/layouts\/[A-Za-z0-9_]+\/map\.bin$/.test(layout.blockdata_filepath)) throw new Error('Invalid layout path')
  const bytes = readFileSync(join(reference, layout.blockdata_filepath))
  if (bytes.length !== layout.width * layout.height * 2) throw new Error('Layout size does not match map.bin')
  const blocks = Array.from({ length: bytes.length / 2 }, (_, i) => bytes.readUInt16LE(2 * i))
  const title = words(name)
  const id = title.toLowerCase().replaceAll(' ', '-')
  const map = 'maps/' + id + '.tmj'
  const image = 'assets/' + id + '.png'
  const tsj = 'tilesets/' + id + '.tsj'
  const config = 'maps.config.json'
  const read = file => existsSync(join(root, file)) ? readFileSync(join(root, file)) : undefined
  const prior = new Map([image, tsj, map, config].map(file => [file, read(file)]))
  const atlas = buildAtlas(data, layout, blocks, id, title, prior.get(image))
  const tmj = buildMap(id, source, layout, blocks, atlas, prior.get(map) && JSON.parse(prior.get(map)))
  const outputs = new Map([[image, atlas.png]])
  function addJson(file, value) {
    const old = prior.get(file)
    if (!old || !isDeepStrictEqual(JSON.parse(old), value)) outputs.set(file, Buffer.from(JSON.stringify(value) + '\n'))
  }
  addJson(tsj, atlas.tileset)
  addJson(map, tmj)
  const registry = prior.get(config) ? JSON.parse(prior.get(config)) : { maps: [], tilesets: [], images: [] }
  for (const [list, entry] of [[registry.maps, id], [registry.tilesets, id], [registry.images, id + '.png']]) {
    if (!list.includes(entry)) list.push(entry)
  }
  addJson(config, registry)
  const changes = [...outputs.keys()].filter(file => !outputs.get(file).equals(prior.get(file) ?? Buffer.alloc(0)))
  const conflicts = changes.filter(file => file !== config && prior.get(file))
  if (!check && !replace && conflicts.length) {
    throw new Error('Existing assets differ (' + conflicts.join(', ') + '). Preview with --check or use --replace.')
  }
  if (!check && changes.length) {
    for (const dir of ['assets', 'tilesets', 'maps']) mkdirSync(join(root, dir), { recursive: true })
    const temp = mkdtempSync(join(root, '.firered-'))
    try {
      for (const [file, original] of prior) {
        if (!isDeepStrictEqual(original, read(file))) throw new Error('Changed during import: ' + file)
      }
      publish(temp, root, outputs, false)
    } finally {
      rmSync(temp, { recursive: true, force: true })
    }
  }
  return { id, width: layout.width, height: layout.height, changes }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: {
      check: { type: 'boolean' }, replace: { type: 'boolean' }, out: { type: 'string' }
    } })
    if (positionals.length !== 1) throw new Error('Usage: npm run import:firered -- MapName [--check] [--replace] [--out directory]')
    const result = importFireRed(positionals[0], { ...values, root: values.out ? resolve(values.out) : studio })
    const status = values.check ? 'Would update' : 'Updated'
    console.log(result.id, result.width + 'x' + result.height, result.changes.length ? status + ' ' + result.changes.join(', ') : 'Up to date')
  } catch (error) {
    console.error('[import:firered]', error.message)
    process.exitCode = 1
  }
}
