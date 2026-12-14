import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { importFireRed } from './import-firered.mjs'
import { syncMaps } from './maps.mjs'

const studio = resolve(import.meta.dirname, '..')
const source = join(studio, 'reference/pokefirered/data/layouts/layouts.json')
const optional = { skip: existsSync(source) ? false : 'FireRed source missing' }
const read = (root, file) => JSON.parse(readFileSync(join(root, file)))
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'firered-import-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}

test('invalid input and missing source leave the destination alone', t => {
  const root = fixture(t)
  assert.throws(() => importFireRed('../x', { root }), /folder name/)
  assert.throws(() => importFireRed('ViridianCity', { root, reference: root }), /Missing FireRed source/)
  assert.deepEqual(readdirSync(root), [])
})

test('clean Viridian import reproduces the Studio assets and preserves game events', optional, t => {
  const root = fixture(t)
  const run = options => importFireRed('ViridianCity', { root, ...options })
  assert.equal(run({ check: true }).changes.length, 4)
  assert.deepEqual(readdirSync(root), [])
  assert.equal(run().changes.length, 4)
  const path = 'maps/viridian-city.tmj'
  const map = read(root, path)
  assert.deepEqual(map, read(studio, path))
  assert.deepEqual(read(root, 'tilesets/viridian-city.tsj'), read(studio, 'tilesets/viridian-city.tsj'))
  assert.deepEqual(importFireRed('ViridianCity', { check: true }).changes, [])
  assert.deepEqual(run().changes, [])

  const events = map.layers.find(l => l.name === 'Events')
  events.objects[0].name = 'CustomSign'
  map.layers[0].data[0] = 0
  writeFileSync(join(root, path), JSON.stringify(map))
  assert.deepEqual(run({ check: true }).changes, [path])
  assert.throws(() => run(), /Existing assets differ/)
  assert.deepEqual(read(root, path), map)
  assert.deepEqual(run({ replace: true }).changes, [path])
  const restored = read(root, path)
  assert.ok(restored.layers[0].data[0])
  assert.deepEqual(restored.layers.find(l => l.name === 'Events'), events)
  assert.deepEqual(run().changes, [])
})

test('multiple outdoor maps import and pass the native Studio export checks', optional, t => {
  const root = fixture(t)
  for (const name of ['ViridianCity', 'Route2', 'ViridianForest', 'PewterCity']) {
    const { id, width, height } = importFireRed(name, { root })
    const map = read(root, 'maps/' + id + '.tmj')
    const events = map.layers.find(l => l.name === 'Events').objects
    assert.equal(new Set(events.map(o => o.name)).size, events.length)
    assert.ok(events.every(o => o.x >= 0 && o.x < width * 16 && o.y >= 0 && o.y < height * 16))
    assert.ok(events.some(o => o.name === 'start'))
    assert.ok(events.some(o => o.type === 'Warp'))
  }
  assert.deepEqual(read(root, 'maps.config.json').maps, ['viridian-city', 'route-2', 'viridian-forest', 'pewter-city'])
  assert.equal(syncMaps({ root, output: join(root, 'game'), checkOnly: true }).length, 12)
})
