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

function parseMap(id) {
  const parse = name => new TiledParser(readFileSync(new URL('../src/tiled/' + name, import.meta.url), 'utf8'))
  const parsedMap = parse(id + '.tmx').parseMap()
  for (const ref of parsedMap.tilesets) Object.assign(ref, parse(ref.source).parseTileset())
  return parsedMap
}

test('Pallet Town connects to Route 1 and blocks the shore and forest borders', async t => {
  const parsedMap = parseMap('pallet-town')
  assert.equal(parsedMap.layers.some(layer => layer.name === 'Collision'), false)
  const foreground = parsedMap.layers.find(layer => layer.name === 'Foreground')
  const details = parsedMap.layers.find(layer => layer.name === 'Details')
  const collisionLayer = parsedMap.layers.find(layer => layer.name === 'Foreground Collision')
  const waterLayer = parsedMap.layers.find(layer => layer.name === 'Water Collision')
  const forestLayer = parsedMap.layers.find(layer => layer.name === 'Forest Collision')
  const forestWidth = 6
  const townRow = 40
  const townY = townRow * parsedMap.tileheight
  assert.equal(parsedMap.width, 36)
  assert.equal(parsedMap.height, townRow + 20)
  assert.equal(parsedMap.tilesets.length, 1)
  const [foregroundTileset] = parsedMap.tilesets
  const collisionGids = new Set(collisionLayer.data.filter(Boolean))
  const foregroundTileIds = new Set(foreground.data.filter(Boolean).map(gid => gid - foregroundTileset.firstgid))
  assert.equal(foreground.properties?.z, 0)
  assert.equal(collisionLayer.properties?.z, -1)
  assert.notEqual(collisionLayer.visible, false)
  assert.equal(collisionLayer.opacity, 0.5)
  assert.equal(collisionLayer.data.slice(townRow * parsedMap.width).filter(Boolean).length, 66)
  assert.equal(collisionGids.size, 1)
  const [runtimeGid] = collisionGids
  const waterCells = Array.from({ length: 12 }, (_, i) => ({ x: forestWidth + 7 + i % 4, y: townRow + 17 + Math.floor(i / 4) }))
  assert.equal(waterLayer.properties?.z, -1)
  assert.deepEqual(
    waterLayer.data.flatMap((gid, index) => gid ? [[index, gid]] : []),
    waterCells.map(({ x, y }) => [y * parsedMap.width + x, runtimeGid])
  )
  assert.equal(forestLayer.properties?.z, -1)
  assert.equal(forestLayer.data.filter(Boolean).length, 2 * forestWidth * parsedMap.height)
  for (const [index, gid] of forestLayer.data.entries()) {
    const x = index % parsedMap.width
    const inForest = x < forestWidth || x >= parsedMap.width - forestWidth
    assert.equal(gid, inForest ? runtimeGid : 0)
    if (inForest) assert.ok(details.data[index], `Forest cell ${index} must have tree artwork`)
  }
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
  const blockingTiles = new Set(foregroundTileset.tiles.filter(tile => tile.properties?.collision)
    .map(tile => tile.id + foregroundTileset.firstgid))
  assert.deepEqual(collisionLayer.data, foreground.data.map(gid => blockingTiles.has(gid) ? runtimeGid : 0))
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
  const groundBoxes = new Set(tileBoxes.filter(box => box.z === 0)
    .map(box => box.y / parsedMap.tileheight * parsedMap.width + box.x / parsedMap.tilewidth))
  assert.ok(groundBoxes.has((townRow + 4) * parsedMap.width + forestWidth + 5), 'House foreground must block ground-level movement')
  for (const [index, gid] of forestLayer.data.entries()) {
    if (gid) assert.ok(groundBoxes.has(index), `Forest cell ${index} must block ground-level movement`)
  }
  for (const { x, y } of waterCells) {
    assert.ok(tileBoxes.some(box => box.z === 0 && box.x === x * parsedMap.tilewidth &&
      box.y === y * parsedMap.tileheight), `Water at (${x}, ${y}) must block ground-level movement`)
  }
  const spawn = data.positions.start
  assert.deepEqual(data.positions.LabReturn, { x: 354, y: 870 })
  assert.deepEqual(spawn, { x: 272, y: townY + 144 }, 'The named start must stay at the same place in town')
  // Walk the exported ground hitboxes from the town spawn through the two-tile opening.
  const { width, height, tilewidth, tileheight } = parsedMap
  const reachable = new Set([spawn.y / tileheight * width + spawn.x / tilewidth])
  for (const index of reachable) {
    for (const next of [index - width, index + width, index - 1, index + 1]) {
      if (next < 0 || next >= width * height || groundBoxes.has(next)) continue
      if (Math.abs(next % width - index % width) <= 1) reachable.add(next)
    }
  }
  for (const x of [18, 19]) {
    for (const y of [townRow - 1, townRow]) {
      assert.ok(reachable.has(y * width + x), `Blocked Route 1 entrance at ${x},${y}`)
    }
  }
  assert.ok(reachable.has(17), 'The northern exit must be reachable from Pallet Town')
  assert.ok(groundBoxes.has(31 * width + 16), 'Route 1 ledge must block walking')
  const playerSize = 12
  const npcs = parsedMap.objects.filter(obj => obj.name?.startsWith('LOCALID_PALLET_'))
  assert.equal(npcs.length, 3)
  for (const { name } of npcs) {
    const { x, y } = data.positions[name]
    assert.ok(Math.abs(x - spawn.x) >= playerSize || Math.abs(y - spawn.y) >= playerSize,
      `${name} overlaps the player spawn`)
    assert.ok(!boxes.some(box => box.z === 0 &&
      box.x < x + playerSize && box.x + box.width > x &&
      box.y < y + playerSize && box.y + box.height > y), `${name} overlaps a blocking tile`)
  }
  assert.ok(!boxes.some(box => box.z === 0 &&
    box.x < spawn.x + playerSize && box.x + box.width > spawn.x &&
    box.y < spawn.y + playerSize && box.y + box.height > spawn.y), 'Blocked player spawn')

  const map = new CollisionTestMap()
  const player = new RpgCommonPlayer()
  player.id = 'water-probe'
  player.x.set(132 + forestWidth * parsedMap.tilewidth)
  player.y.set(townY + 235)
  player.hitbox.set({ w: 12, h: 12 })
  map.players.set({ [player.id]: player })
  map.data.set(data)
  map.loadPhysic()
  t.after(() => map.clearPhysic())
  for (let frame = 0; frame < 60; frame++) {
    await map.movePlayer(player, Direction.Down)
    map.physic.stepFrame()
  }
  const shoreY = townY + 17 * parsedMap.tileheight - player.hitbox().h
  assert.ok(Math.abs(player.y() - shoreY) <= 1, `Player should stop at the shore, got y=${player.y()}`)
})

test('Route 1 NPCs walk on clear tiles and face the player for dialogue', async () => {
  const { tsImport } = await import('tsx/esm/api')
  const { default: server } = await tsImport('../src/modules/main/server.ts', import.meta.url)
  const { RpgEvent, Move } = await import('@rpgjs/server')
  const parsedMap = parseMap('pallet-town')
  const data = { ...server.maps.find(map => map.id === 'pallet-town'), parsedMap }
  const hooks = provideTiledMap().find(p => p.meta.server).useValue.server.map
  await hooks.onBeforeUpdate(data, { getPlayers: () => [] })

  for (const [id, x, y, axis, speaker, graphic] of [
    ['LOCALID_ROUTE1_MART_CLERK', 194, 450, 'y', 'Poké Mart Clerk', 'ulrikke'],
    ['LOCALID_ROUTE1_BOY', 402, 258, 'x', 'Boy', 'hero']
  ]) {
    const entry = data.events.find(e => e.id === id)
    assert.deepEqual([entry.x, entry.y], [x, y])
    const npc = new RpgEvent()
    npc.x.set(x)
    npc.y.set(y)
    let step
    npc.infiniteMoveRoute = routes => { [step] = routes }
    entry.event.onInit.call(npc)
    assert.deepEqual([...npc.graphics()], [graphic])
    assert.equal(step(npc).length, 16)
    for (const offset of [-16, 16]) {
      const px = axis === 'x' ? x + offset : x
      const py = axis === 'y' ? y + offset : y
      assert.ok(!data.hitboxes.some(box => box.z === 0 && box.x < px + 12 && box.x + box.width > px &&
        box.y < py + 12 && box.y + box.height > py))
      npc[axis].set(axis === 'x' ? px : py)
      const back = axis === 'x' ? (offset > 0 ? Move.left(16) : Move.right(16))
        : (offset > 0 ? Move.up(16) : Move.down(16))
      assert.deepEqual(step(npc), back)
    }
    let dialogue
    await entry.event.onAction.call(npc, { playSound() {}, showText(text, options) { dialogue = { text, options } } })
    assert.ok(dialogue.text)
    assert.equal(dialogue.options.speaker, speaker)
    assert.equal(dialogue.options.talkWith, npc)
  }
})

test('Oak’s Lab keeps the central aisle, entry and three exits clear', async () => {
  const parsedMap = parseMap('oaks-lab')
  const data = { id: 'oaks-lab', parsedMap }
  const room = { getPlayers: () => [] }
  const hooks = provideTiledMap().find(p => p.meta.server).useValue.server.map
  await hooks.onBeforeUpdate(data, room)
  hooks.onPhysicsInit(room, { mapData: data })

  const blocked = new Set(data.hitboxes.filter(box => box.z === 0)
    .map(box => box.y / 16 * parsedMap.width + box.x / 16))
  assert.equal(blocked.size, 57)
  const foreground = parsedMap.layers.find(layer => layer.name === 'Foreground')
  const [atlas] = parsedMap.tilesets
  const tops = [
    [1, 3], [2, 3], // generator
    ...[0, 1, 2, 3, 4, 8, 9, 10, 11, 12].map(x => [x, 7]), // shelves
    [0, 11], [12, 11] // plants
  ]
  for (const [x, y] of tops) {
    const index = y * parsedMap.width + x
    const tile = atlas.tiles.find(tile => tile.id === foreground.data[index] - atlas.firstgid)
    assert.equal(tile?.properties?.z, 1, `Top at (${x}, ${y}) must draw above the hero`)
    assert.ok(!blocked.has(index), 'The hero can walk behind the top')
    assert.ok(blocked.has(index + parsedMap.width), 'The base must remain solid')
  }
  assert.deepEqual(data.positions.start, { x: 98, y: 178 })
  for (const x of [5, 6, 7]) {
    assert.deepEqual(data.positions['LabExit' + x], { x: x * 16 + 2, y: 214 })
    for (let y = 5; y <= 13; y++) assert.ok(!blocked.has(y * parsedMap.width + x))
  }
  for (const x of [8, 9, 10]) {
    assert.ok(blocked.has(4 * parsedMap.width + x), 'Starter table must block movement')
    assert.ok(!blocked.has(5 * parsedMap.width + x), 'Each ball must be approachable')
  }
})

test('Viridian City connects to Route 1 across the full road and its signs are reachable', async () => {
  const { tsImport } = await import('tsx/esm/api')
  const { default: server } = await tsImport('../src/modules/main/server.ts', import.meta.url)
  const hooks = provideTiledMap().find(p => p.meta.server).useValue.server.map
  const room = { getPlayers: () => [] }
  for (const id of ['pallet-town', 'viridian-city']) {
    const parsedMap = parseMap(id)
    const data = { ...server.maps.find(map => map.id === id), parsedMap }
    await hooks.onBeforeUpdate(data, room)
    hooks.onPhysicsInit(room, { mapData: data })
    const { width, height } = parsedMap
    const blocked = new Set(data.hitboxes.filter(box => box.z === 0)
      .map(box => box.y / 16 * width + box.x / 16))
    const city = id === 'viridian-city'
    const spawn = city ? data.positions.start : data.positions.Route1Return
    assert.deepEqual(spawn, city ? { x: 370, y: 594 } : { x: 274, y: 34 })
    const start = Math.floor(spawn.y / 16) * width + Math.floor(spawn.x / 16)
    assert.ok(!blocked.has(start))
    const reachable = new Set([start])
    for (const index of reachable) {
      const x = index % width
      for (const next of [index - width, index + width, index - 1, index + 1]) {
        if (next < 0 || next >= width * height || Math.abs(next % width - x) > 1) continue
        if (!blocked.has(next)) reachable.add(next)
      }
    }
    for (const x of city ? [22, 23, 24, 25] : [16, 17, 18, 19]) {
      const name = (city ? 'Route1Exit' : 'ViridianExit') + x
      const exit = data.events.find(event => event.id === name)
      const y = city ? height - 1 : 0
      assert.deepEqual([exit.x, exit.y], [x * 16 + 2, y * 16 + 2])
      assert.ok(reachable.has(y * width + x))
      let destination
      await exit.event.onPlayerTouch({ changeMap(...args) { destination = args } })
      assert.deepEqual(destination, city ? ['pallet-town', { x: 274, y: 34 }] : ['viridian-city', { x: 370, y: 594 }])
    }
    if (!city) continue
    assert.deepEqual([width, height], [48, 40])
    assert.equal(blocked.size, 1047 + 30) // Solid cells plus the pond at water elevation
    for (const [x, y] of [[26, 26], [25, 11], [36, 10], [25, 18], [36, 19]]) {
      assert.ok(blocked.has(y * width + x), `Door at (${x}, ${y}) should be solid`)
      assert.ok(reachable.has((y + 1) * width + x), `Door at (${x}, ${y}) needs a clear approach`)
    }
    for (let y = 26; y <= 30; y++) {
      for (let x = 11; x <= 16; x++) assert.ok(blocked.has(y * width + x), 'The pond blocks walking')
    }
    for (const { id, x, y } of data.events) {
      const index = Math.floor(y / 16) * width + Math.floor(x / 16)
      if (/Sign$|Tips$|Door$/.test(id)) {
        assert.ok(blocked.has(index))
        assert.ok([1, -1, width, -width].some(offset => reachable.has(index + offset)), id)
      } else assert.ok(reachable.has(index), id)
    }
  }
})

test('Cloud Marketplace links both maps and keeps the counter, shelves and exits accessible', async () => {
  const { tsImport } = await import('tsx/esm/api')
  const { default: server } = await tsImport('../src/modules/main/server.ts', import.meta.url)
  const { RpgEvent } = await import('@rpgjs/server')
  const hooks = provideTiledMap().find(p => p.meta.server).useValue.server.map
  const room = { getPlayers: () => [] }
  async function load(id) {
    const data = { ...server.maps.find(map => map.id === id), parsedMap: parseMap(id) }
    await hooks.onBeforeUpdate(data, room)
    hooks.onPhysicsInit(room, { mapData: data })
    return data
  }
  const city = await load('viridian-city')
  const mart = await load('viridian-city-mart')
  const event = name => mart.events.find(e => e.id === name)
  const door = city.events.find(e => e.id === 'MartDoor')
  const player = { changeMap(id, pos) { this.destination = [id, pos] } }
  await door.event.onPlayerTouch(player)
  assert.deepEqual(player.destination, [mart.id, mart.positions.start])
  assert.deepEqual(mart.positions.start, { x: 66, y: 98 })
  assert.ok(city.positions.MartReturn.y > door.y + 12)
  assert.ok(door.y + 12 > 20 * 16, 'Door trigger extends beyond the wall')
  const blocked = new Set(mart.hitboxes.filter(b => b.z === 0).map(b => b.y / 16 * 11 + b.x / 16))
  for (let y = 2; y <= 6; y++) {
    for (let x = 4; x <= 6; x++) assert.ok(!blocked.has(y * 11 + x))
  }
  for (const name of ['MartCounter', 'MartTerminal', 'StorageShelf', 'ComputeShelf', 'QueueShelf']) {
    const { x, y } = event(name)
    assert.ok(blocked.has((y - 2) / 16 * 11 + (x - 2) / 16), name)
  }
  for (const x of [3, 4, 5]) {
    const exit = event('MartExit' + x)
    assert.deepEqual([exit.x, exit.y], [x * 16 + 2, 134])
    assert.ok(!blocked.has(7 * 11 + x))
    assert.ok(!blocked.has(8 * 11 + x))
    await exit.event.onPlayerTouch(player)
    assert.deepEqual(player.destination, [city.id, city.positions.MartReturn])
  }
  const clerk = new RpgEvent()
  event('LOCALID_VIRIDIAN_MART_CLERK').event.onInit.call(clerk)
  assert.equal(clerk.getDirection(), Direction.Right)
  for (const [x, y] of [[2, 3], [5, 2], [6, 2], [7, 2], [9, 4], [9, 5], [9, 6]]) {
    assert.ok(!blocked.has(y * 11 + x))
  }

  function shopper() {
    let trial = ''
    return {
      cloudTrial: Object.assign(() => trial, { set(value) { trial = value } }),
      playSound() {}, showText(text) { this.text = text; (this.messages ??= []).push(text) },
      showChoices(_, choices) { return choices.find(c => c.value === this.answer) },
      async face(name, direction) {
        const { x, y, event: action } = event(name)
        this.x = () => x + (direction === 'left' ? 16 : -16)
        this.y = () => y
        this.getDirection = () => direction
        await action.onAction.call({ x: () => x, y: () => y }, this)
      }
    }
  }
  const first = shopper()
  const second = shopper()
  await first.face('MartCounter', 'left')
  assert.match(first.messages[0], /Cloud Marketplace/)
  await first.face('StorageShelf', 'right')
  assert.equal(first.cloudTrial(), '')
  first.answer = 'try'
  for (const [shelf, trial] of [['StorageShelf', 'Cloud Storage'], ['ComputeShelf', 'Cloud Compute'], ['QueueShelf', 'Message Queue']]) {
    await first.face(shelf, 'right')
    assert.equal(first.cloudTrial(), trial)
    await first.face('MartTerminal', 'left')
    assert.ok(first.text.includes(trial + ' demo'))
  }
  assert.equal(second.cloudTrial(), '')
  await second.face('MartTerminal', 'left')
  assert.match(second.text, /Pick a free cloud trial/)
})
