import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blockedTiles, layerOf, loadMap } from '../helpers/maps.mjs'

const map = await loadMap('oaks-lab')
const { width, tilesets: [atlas] } = map.parsedMap
const blocked = blockedTiles(map)

test('the hero can walk behind tall furniture but not through it', () => {
    const tops = [
        [1, 3], [2, 3], // generator
        ...[0, 1, 2, 3, 4, 8, 9, 10, 11, 12].map(x => [x, 7]), // shelves
        [0, 11], [12, 11] // plants
    ]
    for (const [x, y] of tops) {
        const index = y * width + x
        const tile = atlas.tiles.find(tile => tile.id === layerOf(map, 'Foreground').data[index] - atlas.firstgid)
        assert.equal(tile?.properties?.z, 1, `Top at (${x}, ${y}) must draw above the hero`)
        assert.ok(!blocked.has(index))
        assert.ok(blocked.has(index + width), 'The base must be solid')
    }
})

test('the aisle, the exits and the starter table can be reached', () => {
    assert.deepEqual([map.positions.start.x, map.positions.start.y], [98, 178])
    for (const x of [5, 6, 7]) {
        const exit = map.positions['LabExit' + x]
        assert.deepEqual([exit.x, exit.y], [x * 16 + 2, 214])
        for (let y = 5; y <= 13; y++) assert.ok(!blocked.has(y * width + x))
    }
    for (const x of [8, 9, 10]) {
        assert.ok(blocked.has(4 * width + x), 'The starter table must be solid')
        assert.ok(!blocked.has(5 * width + x), 'Each ball needs free space in front')
    }
})
