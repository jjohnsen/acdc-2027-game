import { test } from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { EventEmitter, once } from 'node:events'
import { syncMaps, watchMaps } from './maps.mjs'

const studio = resolve(import.meta.dirname, '..')
const files = ['pallet-town.png', 'pallet-town.tsx', 'pallet-town.tmx']

// Use copies of the real source assets and a disposable game folder.
function fixture(t) {
  const root = mkdtempSync(join(import.meta.dirname, '.test-maps-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const output = join(root, 'game')
  for (const dir of ['maps', 'tilesets', 'assets', 'game']) mkdirSync(join(root, dir))
  writeFileSync(join(root, 'maps.config.json'), JSON.stringify({
    maps: ['pallet-town'], tilesets: ['pallet-town'], images: ['pallet-town.png']
  }))
  for (const file of ['maps/pallet-town.tmj', 'tilesets/pallet-town.tsj', 'assets/pallet-town.png']) {
    copyFileSync(join(studio, file), join(root, file))
  }
  return { root, output }
}

test('Viridian City matches the optional FireRed layout, layers and walking boundaries', t => {
  const data = join(studio, 'reference/pokefirered/data')
  if (!existsSync(data)) return t.skip('FireRed reference is not installed')
  const blocks = readFileSync(join(data, 'layouts/ViridianCity/map.bin'))
  const attributes = Buffer.concat(['primary/general', 'secondary/viridian_city'].map(set =>
    readFileSync(join(data, 'tilesets', set, 'metatile_attributes.bin'))))
  const map = JSON.parse(readFileSync(join(studio, 'maps/viridian-city.tmj')))
  const layer = Object.fromEntries(map.layers.map(l => [l.name, l.data]))
  const first = map.tilesets[0].firstgid
  assert.equal(map.width * map.height * 2, blocks.length)
  for (let i = 0; i < blocks.length / 2; i++) {
    const block = blocks.readUInt16LE(i * 2)
    const id = block & 0x3ff
    const covered = ((attributes.readUInt32LE(id * 4) >>> 29) & 3) === 1
    const position = `(${i % map.width}, ${Math.floor(i / map.width)})`
    assert.equal(layer.Ground[i], first + id, position)
    // The two planes occupy separate 736-cell ranges. Empty tops are omitted.
    const top = covered ? layer.Details[i] : layer.Foreground[i]
    if (top) assert.equal(top, first + 736 + id, position)
    assert.equal(covered ? layer.Foreground[i] : layer.Details[i], 0, position)
    assert.equal(Boolean(layer.Collision[i]), Boolean(block & 0xc00) || block >>> 12 === 1, position)
  }
})

test('dry run, export, visible actors, local references and idempotent sync', t => {
  const options = fixture(t)
  const { root, output } = options
  const input = join(root, 'maps/pallet-town.tmj')
  const original = readFileSync(input)
  assert.deepEqual(syncMaps({ ...options, checkOnly: true }), files)
  assert.deepEqual(readdirSync(output), [])
  assert.deepEqual(syncMaps(options), files)
  const xml = readFileSync(join(output, 'pallet-town.tmx'), 'utf8')
  assert.match(xml, /<tileset [^>]*source="pallet-town\.tsx"/)
  assert.doesNotMatch(xml.match(/<objectgroup [^>]*name="Events"[^>]*>/)[0], /visible="0"/)
  const tsx = readFileSync(join(output, 'pallet-town.tsx'), 'utf8')
  assert.match(tsx, /<image source="pallet-town\.png"/)
  assert.match(tsx, /<property name="collision" type="bool" value="true"/)
  assert.doesNotMatch(xml, /collision-overlay\.tsx/)
  assert.deepEqual(readFileSync(join(output, 'pallet-town.png')), readFileSync(join(root, 'assets/pallet-town.png')))
  assert.deepEqual(readFileSync(input), original)
  assert.deepEqual(syncMaps(options), [])
})

test('changing collision metadata publishes a new tileset name for the runtime cache', t => {
  const options = fixture(t)
  const sourcePath = join(options.root, 'tilesets/pallet-town.tsj')
  const runtimePath = join(options.output, 'pallet-town.tsx')
  const runtimeName = () => readFileSync(runtimePath, 'utf8').match(/<tileset\b[^>]*\bname="([^"]+)"/)[1]
  syncMaps(options)
  const previousName = runtimeName()
  const source = JSON.parse(readFileSync(sourcePath, 'utf8'))
  const tile = source.tiles.find(tile =>
    tile.id !== 1470 && tile.id !== 1471 && tile.properties?.some(property => property.name === 'collision')
  )
  tile.properties.find(property => property.name === 'collision').value = false
  writeFileSync(sourcePath, JSON.stringify(source))

  assert.deepEqual(syncMaps(options), ['pallet-town.tsx'])
  assert.notEqual(runtimeName(), previousName)
  assert.equal(JSON.parse(readFileSync(sourcePath, 'utf8')).name, source.name)
})

test('watch recovers from an incomplete PNG and preserves unrelated files', { timeout: 30000 }, async t => {
  const options = fixture(t)
  const { root, output } = options
  const events = new EventEmitter()
  const stop = watchMaps(root, () => {
    try { events.emit('result', syncMaps(options)) }
    catch (error) { events.emit('result', error) }
  })
  t.after(stop)
  const before = files.map(name => readFileSync(join(output, name)))
  const png = join(root, 'assets', files[0])
  const unrelated = join(output, 'unrelated.txt')
  writeFileSync(unrelated, 'keep')
  let ready = once(events, 'result')
  writeFileSync(png, before[0].subarray(0, 64))
  const [failure] = await ready
  assert.match(failure.message, /incomplete PNG/)
  assert.deepEqual(files.map(name => readFileSync(join(output, name))), before)

  // Simulate the replace-by-rename save used by editors and MCP.
  writeFileSync(join(output, files[0]), 'stale')
  writeFileSync(join(root, 'replacement'), before[0])
  ready = once(events, 'result')
  renameSync(join(root, 'replacement'), png)
  const [repaired] = await ready
  assert.deepEqual(repaired, [files[0]])
  assert.deepEqual(readFileSync(join(output, files[0])), before[0])

  // Atomic saves may replace both source documents in a single burst.
  const documents = files.filter(name => !name.endsWith('.png'))
  for (const name of documents) rmSync(join(output, name))
  ready = once(events, 'result')
  for (const file of ['maps/pallet-town.tmj', 'tilesets/pallet-town.tsj']) {
    const path = join(root, file)
    copyFileSync(path, path + '.tmp')
    renameSync(path + '.tmp', path)
  }
  assert.deepEqual((await ready)[0], documents)
  assert.deepEqual(files.map(name => readFileSync(join(output, name))), before)
  assert.equal(readFileSync(unrelated, 'utf8'), 'keep')
})
