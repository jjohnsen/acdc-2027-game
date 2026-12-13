import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { TiledParser } from '@canvasengine/tiled'
import { provideTiledMap } from '@rpgjs/tiledmap/server'

test('Pallet Town uses native tile collisions and leaves its spawn open', async () => {
  const parse = name => new TiledParser(readFileSync(new URL('../src/tiled/' + name, import.meta.url), 'utf8'))
  const parsedMap = parse('pallet-town.tmx').parseMap()
  for (const ref of parsedMap.tilesets) Object.assign(ref, parse(ref.source).parseTileset())
  const data = { id: 'pallet-town', parsedMap }
  const room = { getPlayers: () => [] }
  const hooks = provideTiledMap().find(p => p.meta.server).useValue.server.map
  await hooks.onBeforeUpdate(data, room)
  hooks.onPhysicsInit(room, { mapData: data })

  const boxes = data.hitboxes
  assert.ok(boxes.length > 0, 'No blocking tiles')
  assert.equal(new Set(boxes.map(box => box.id)).size, boxes.length)
  assert.ok(boxes.every(box => box.width === parsedMap.tilewidth && box.height === parsedMap.tileheight))
  const spawn = { x: 176, y: 144, size: 12 }
  assert.ok(!boxes.some(box => box.z === 0 &&
    box.x < spawn.x + spawn.size && box.x + box.width > spawn.x &&
    box.y < spawn.y + spawn.size && box.y + box.height > spawn.y), 'Blocked player spawn')
})
