import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blockedTiles, loadMap, reachableTiles } from '../helpers/maps.mjs'

const map = await loadMap('viridian-city')
const { width, height } = map.parsedMap
const blocked = blockedTiles(map)
const reachable = reachableTiles(map, blocked, map.positions.start)

test('the road south can be walked across its full width', () => {
    assert.deepEqual([map.positions.start.x, map.positions.start.y], [370, 594])
    for (const x of [22, 23, 24, 25]) {
        const exit = map.events.find(event => event.id === 'Route1Exit' + x)
        assert.deepEqual([exit.x, exit.y], [x * 16 + 2, (height - 1) * 16 + 2])
        assert.ok(reachable.has((height - 1) * width + x))
    }
})

test('doors and signs are solid and can be reached, and the pond blocks walking', () => {
    for (const { id, x, y } of map.events) {
        const index = Math.floor(y / 16) * width + Math.floor(x / 16)
        if (/Sign$|Tips$|Door$/.test(id)) {
            assert.ok(blocked.has(index), id)
            assert.ok([1, -1, width, -width].some(offset => reachable.has(index + offset)), id)
        } else assert.ok(reachable.has(index), id)
    }
    for (let y = 26; y <= 30; y++) {
        for (let x = 11; x <= 16; x++) assert.ok(blocked.has(y * width + x))
    }
})
