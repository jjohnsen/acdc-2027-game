import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { TiledParser } from '@canvasengine/tiled'
import { Direction, RpgCommonMap, RpgCommonPlayer } from '@rpgjs/common'
import { provideTiledMap } from '@rpgjs/tiledmap/server'
import { signal } from '@signe/reactive'

class CollisionTestMap extends RpgCommonMap {
  players = signal({})
  events = signal({})
}

test('Pallet Town blocks walking into water and leaves its spawn open', async t => {
  const parse = name => new TiledParser(readFileSync(new URL('../src/tiled/' + name, import.meta.url), 'utf8'))
  const parsedMap = parse('pallet-town.tmx').parseMap()
  for (const ref of parsedMap.tilesets) Object.assign(ref, parse(ref.source).parseTileset())
  assert.equal(parsedMap.layers.some(layer => layer.name === 'Collision'), false)
  const foreground = parsedMap.layers.find(layer => layer.name === 'Foreground')
  const collisionLayer = parsedMap.layers.find(layer => layer.name === 'Foreground Collision')
  const waterLayer = parsedMap.layers.find(layer => layer.name === 'Water Collision')
  assert.equal(parsedMap.tilesets.length, 1)
  const [foregroundTileset] = parsedMap.tilesets
  const collisionGids = new Set(collisionLayer.data.filter(Boolean))
  const foregroundTileIds = new Set(foreground.data.filter(Boolean).map(gid => gid - foregroundTileset.firstgid))
  assert.equal(foreground.properties?.z, 0)
  assert.equal(collisionLayer.properties?.z, -1)
  assert.notEqual(collisionLayer.visible, false)
  assert.equal(collisionLayer.opacity, 0.5)
  assert.equal(collisionLayer.data.filter(Boolean).length, 66)
  assert.equal(collisionGids.size, 1)
  const [runtimeGid] = collisionGids
  const waterCells = Array.from({ length: 12 }, (_, i) => ({ x: 7 + i % 4, y: 17 + Math.floor(i / 4) }))
  assert.equal(waterLayer.properties?.z, -1)
  assert.deepEqual(
    waterLayer.data.flatMap((gid, index) => gid ? [[index, gid]] : []),
    waterCells.map(({ x, y }) => [y * parsedMap.width + x, runtimeGid])
  )
  const runtimeTile = foregroundTileset.tiles.find(tile => tile.id === runtimeGid - foregroundTileset.firstgid)
  assert.equal(runtimeTile?.properties?.collision, true)
  assert.equal(runtimeTile?.properties?.z, 1)
  const editorTile = foregroundTileset.tiles.find(tile => tile.properties?.runtimeTile === runtimeTile.id)
  assert.ok(editorTile, 'The exported tileset must map the red editor tile to the runtime tile')
  const studioMap = JSON.parse(readFileSync(new URL('../../acdc-map-studio/maps/pallet-town.tmj', import.meta.url), 'utf8'))
  const editorCollision = studioMap.layers.find(layer => layer.name === 'Foreground Collision')
  const editorGid = foregroundTileset.firstgid + editorTile.id
  assert.deepEqual(editorCollision.data, collisionLayer.data.map(gid => gid ? editorGid : 0))
  for (const tileId of foregroundTileIds) {
    assert.equal(foregroundTileset.tiles.find(tile => tile.id === tileId)?.properties?.z, 1,
      `Foreground tile ${tileId} must render above the hero`)
  }
  const data = { id: 'pallet-town', parsedMap }
  const room = { getPlayers: () => [] }
  const hooks = provideTiledMap().find(p => p.meta.server).useValue.server.map
  await hooks.onBeforeUpdate(data, room)
  hooks.onPhysicsInit(room, { mapData: data })

  const boxes = data.hitboxes
  assert.ok(boxes.length > 0, 'No blocking tiles')
  assert.equal(new Set(boxes.map(box => box.id)).size, boxes.length)
  const tileBoxes = boxes.filter(box => box.id.startsWith('__tiled_collision__:'))
  assert.ok(tileBoxes.every(box => box.width === parsedMap.tilewidth && box.height === parsedMap.tileheight))
  assert.ok(boxes.some(box => box.z === 0 && box.x === 80 && box.y === 64), 'House foreground must block ground-level movement')
  for (const { x, y } of waterCells) {
    assert.ok(tileBoxes.some(box => box.z === 0 && box.x === x * parsedMap.tilewidth &&
      box.y === y * parsedMap.tileheight), `Water at (${x}, ${y}) must block ground-level movement`)
  }
  const spawn = { x: 176, y: 144, size: 12 }
  assert.ok(!boxes.some(box => box.z === 0 &&
    box.x < spawn.x + spawn.size && box.x + box.width > spawn.x &&
    box.y < spawn.y + spawn.size && box.y + box.height > spawn.y), 'Blocked player spawn')

  const map = new CollisionTestMap()
  const player = new RpgCommonPlayer()
  player.id = 'water-probe'
  player.x.set(132)
  player.y.set(235)
  player.hitbox.set({ w: 12, h: 12 })
  map.players.set({ [player.id]: player })
  map.data.set(data)
  map.loadPhysic()
  t.after(() => map.clearPhysic())
  for (let frame = 0; frame < 60; frame++) {
    await map.movePlayer(player, Direction.Down)
    map.physic.stepFrame()
  }
  const shoreY = 17 * parsedMap.tileheight - player.hitbox().h
  assert.ok(Math.abs(player.y() - shoreY) <= 1, `Player should stop at the shore, got y=${player.y()}`)
})
