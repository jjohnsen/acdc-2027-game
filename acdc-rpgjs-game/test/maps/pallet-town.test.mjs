import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Direction, RpgCommonMap, RpgCommonPlayer } from '@rpgjs/common'
import { Move, RpgEvent } from '@rpgjs/server'
import { signal } from '@signe/reactive'
import { blockedTiles, isBlocked, layerOf, loadMap, reachableTiles } from '../helpers/maps.mjs'
import { act, createWorld } from '../helpers/player.mjs'

const map = await loadMap('pallet-town')
const { width, height } = map.parsedMap
const townRow = 40 // Route 1 is above the town.
const forestWidth = 6
const blocked = blockedTiles(map)

test('foreground, water and forest tiles block walking', () => {
    const [tileset] = map.parsedMap.tilesets
    const tile = gid => tileset.tiles.find(tile => tile.id === gid - tileset.firstgid)
    const foreground = layerOf(map, 'Foreground').data
    const collision = layerOf(map, 'Foreground Collision').data
    foreground.forEach((gid, index) => {
        if (gid) assert.equal(tile(gid)?.properties?.z, 1, `Foreground tile ${index} must draw above the hero`)
        assert.equal(Boolean(collision[index]), Boolean(tile(gid)?.properties?.collision), `Collision at tile ${index}`)
    })
    for (let index = 0; index < width * height; index++) {
        const x = index % width
        const forest = x < forestWidth || x >= width - forestWidth
        assert.equal(Boolean(layerOf(map, 'Forest Collision').data[index]), forest)
        if (forest) assert.ok(layerOf(map, 'Details').data[index], `Forest tile ${index} needs a tree`)
    }
    for (const name of ['Foreground Collision', 'Water Collision', 'Forest Collision']) {
        layerOf(map, name).data.forEach((gid, index) => {
            if (gid) assert.ok(blocked.has(index), `${name} at tile ${index} must block walking`)
        })
    }
})

test('the exported collisions match the map in the studio', () => {
    const studio = JSON.parse(readFileSync(new URL('../../../acdc-map-studio/maps/pallet-town.tmj', import.meta.url), 'utf8'))
    const source = studio.layers.find(layer => layer.name === 'Foreground Collision')
    assert.deepEqual(source.data.map(Boolean), layerOf(map, 'Foreground Collision').data.map(Boolean))
})

test('players can walk from the start through Route 1 to Viridian City', () => {
    const { start } = map.positions
    assert.deepEqual([start.x, start.y], [272, 784])
    assert.ok(!isBlocked(map, start))
    const reachable = reachableTiles(map, blocked, start)
    for (const x of [18, 19]) {
        for (const y of [townRow - 1, townRow]) assert.ok(reachable.has(y * width + x), `Route 1 entrance at ${x},${y}`)
    }
    for (const x of [16, 17, 18, 19]) {
        const exit = map.events.find(event => event.id === 'ViridianExit' + x)
        assert.deepEqual([exit.x, exit.y], [x * 16 + 2, 2])
        assert.ok(reachable.has(x))
    }
    assert.ok(blocked.has(31 * width + 16), 'The Route 1 ledge must block walking')
})

test('NPCs stand on free tiles away from the start', () => {
    const { start } = map.positions
    const names = map.events.map(event => event.id).filter(id => id.startsWith('LOCALID_PALLET_'))
    assert.equal(names.length, 3)
    for (const name of names) {
        const position = map.positions[name]
        assert.ok(Math.abs(position.x - start.x) >= 12 || Math.abs(position.y - start.y) >= 12, `${name} overlaps the start`)
        assert.ok(!isBlocked(map, position), `${name} overlaps a blocking tile`)
    }
})

test('a player walking south stops at the shore', async t => {
    class TestMap extends RpgCommonMap {
        players = signal({})
        events = signal({})
    }
    const world = new TestMap()
    const player = new RpgCommonPlayer()
    player.id = 'swimmer'
    player.x.set(228)
    player.y.set(875)
    player.hitbox.set({ w: 12, h: 12 })
    world.players.set({ [player.id]: player })
    world.data.set(map)
    world.loadPhysic()
    t.after(() => world.clearPhysic())
    for (let frame = 0; frame < 60; frame++) {
        await world.movePlayer(player, Direction.Down)
        world.physic.stepFrame()
    }
    const shore = (townRow + 17) * 16 - 12
    assert.ok(Math.abs(player.y() - shore) <= 1, `Stopped at y=${player.y()}`)
})

test('Route 1 NPCs walk one tile and back on free tiles, and face the player', async () => {
    for (const [id, axis, speaker, graphic] of [
        ['LOCALID_ROUTE1_MART_CLERK', 'y', 'Poké Mart Clerk', 'ulrikke'],
        ['LOCALID_ROUTE1_BOY', 'x', 'Boy', 'hero']
    ]) {
        const entry = map.events.find(event => event.id === id)
        const npc = new RpgEvent()
        npc.x.set(entry.x)
        npc.y.set(entry.y)
        let step
        npc.infiniteMoveRoute = routes => { [step] = routes }
        entry.event.onInit.call(npc)
        assert.deepEqual([...npc.graphics()], [graphic])
        assert.equal(step(npc).length, 16)
        for (const offset of [-16, 16]) {
            const position = { x: entry.x, y: entry.y, [axis]: entry[axis] + offset }
            assert.ok(!isBlocked(map, position))
            npc[axis].set(position[axis])
            const back = axis === 'x' ? (offset > 0 ? Move.left(16) : Move.right(16))
                : (offset > 0 ? Move.up(16) : Move.down(16))
            assert.deepEqual(step(npc), back)
        }
        const player = createWorld().player()
        const talkedTo = await act(player, entry)
        assert.equal(player.dialogue[0].speaker, speaker)
        assert.equal(player.dialogue[0].talkWith, talkedTo)
    }
})
