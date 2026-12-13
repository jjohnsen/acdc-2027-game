import { test } from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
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
  for (const file of ['maps/pallet-town.tmj', 'tilesets/pallet-town.tsj', 'assets/pallet-town.png']) {
    copyFileSync(join(studio, file), join(root, file))
  }
  writeFileSync(join(root, 'maps.config.json'), JSON.stringify({
    maps: ['pallet-town'], tilesets: ['pallet-town'], images: ['pallet-town.png']
  }))
  return { root, output }
}

test('dry run, export, visible actors, local references and idempotent sync', t => {
  const options = fixture(t)
  const { root, output } = options
  const input = join(root, 'maps/pallet-town.tmj')
  const original = readFileSync(input)
  assert.deepEqual(syncMaps({ ...options, checkOnly: true }), files)
  assert.deepEqual(readdirSync(output), [])
  assert.deepEqual(syncMaps(options), files)
  const xml = readFileSync(join(output, files[2]), 'utf8')
  assert.match(xml, /<tileset [^>]*source="pallet-town\.tsx"/)
  assert.doesNotMatch(xml.match(/<objectgroup [^>]*name="Events"[^>]*>/)[0], /visible="0"/)
  const tsx = readFileSync(join(output, files[1]), 'utf8')
  assert.match(tsx, /<image source="pallet-town\.png"/)
  assert.match(tsx, /<property name="collision" type="bool" value="true"/)
  assert.deepEqual(readFileSync(input), original)
  assert.deepEqual(syncMaps(options), [])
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
  for (const name of files.slice(1)) rmSync(join(output, name))
  ready = once(events, 'result')
  for (const file of ['maps/pallet-town.tmj', 'tilesets/pallet-town.tsj']) {
    const path = join(root, file)
    copyFileSync(path, path + '.tmp')
    renameSync(path + '.tmp', path)
  }
  assert.deepEqual((await ready)[0], files.slice(1))
  assert.deepEqual(files.map(name => readFileSync(join(output, name))), before)
  assert.equal(readFileSync(unrelated, 'utf8'), 'keep')
})
