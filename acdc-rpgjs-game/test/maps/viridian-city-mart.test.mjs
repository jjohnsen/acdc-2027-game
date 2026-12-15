import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Direction } from '@rpgjs/common'
import { RpgEvent } from '@rpgjs/server'
import { blockedTiles, loadMap } from '../helpers/maps.mjs'
import { act, createWorld } from '../helpers/player.mjs'

const map = await loadMap('viridian-city-mart')
const { width } = map.parsedMap
const blocked = blockedTiles(map)
const event = name => map.events.find(event => event.id === name)

test('the shop floor is free, and the counter, terminal and shelves are solid', () => {
    for (let y = 2; y <= 6; y++) {
        for (let x = 4; x <= 6; x++) assert.ok(!blocked.has(y * width + x))
    }
    for (const [x, y] of [[2, 3], [7, 2], [9, 4], [9, 5], [9, 6], ...[3, 4, 5].flatMap(x => [[x, 7], [x, 8]])]) {
        assert.ok(!blocked.has(y * width + x), `Tile ${x},${y} must be free`)
    }
    for (const name of ['MartCounter', 'MartTerminal', 'StorageShelf', 'ComputeShelf', 'QueueShelf']) {
        const { x, y } = event(name)
        assert.ok(blocked.has((y - 2) / 16 * width + (x - 2) / 16), name)
    }
    const clerk = new RpgEvent()
    event('LOCALID_VIRIDIAN_MART_CLERK').event.onInit.call(clerk)
    assert.equal(clerk.getDirection(), Direction.Right)
})

test('each player can try one cloud trial at a time', async () => {
    const world = createWorld()
    const first = world.player('first')
    const second = world.player('second')
    await act(first, event('MartCounter'))
    assert.match(first.texts()[0], /Cloud Marketplace/)
    await act(first, event('StorageShelf'), 'right')
    await act(first, event('MartTerminal'))
    assert.match(first.texts().at(-1), /Pick a free cloud trial/)
    first.answer = 'try'
    for (const [shelf, trial] of [['StorageShelf', 'Cloud Storage'], ['ComputeShelf', 'Cloud Compute'], ['QueueShelf', 'Message Queue']]) {
        await act(first, event(shelf), 'right')
        assert.ok(first.texts().at(-1).includes(trial + ' is ready!'))
        await act(first, event('MartTerminal'))
        assert.ok(first.texts().at(-1).includes(trial + ' demo'))
    }
    await act(second, event('MartTerminal'))
    assert.match(second.texts().at(-1), /Pick a free cloud trial/)
})
