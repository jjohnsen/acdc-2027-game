import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isBlocked, loadMap } from '../helpers/maps.mjs'
import { maps } from '../../src/modules/main/maps/index.ts'

test('every event has a marker in Tiled, and every warp leads to its marker on a free tile', async () => {
    // The marker on the other map where each warp should put the player.
    const arrivals = {
        MAP_PALLET_TOWN_PROFESSOR_OAKS_LAB: 'start', LabExit: 'LabReturn',
        ViridianExit: 'start', Route1Exit: 'Route1Return',
        MartDoor: 'start', MartExit: 'MartReturn'
    }
    const loaded = Object.fromEntries(await Promise.all(maps.map(async ({ id }) => [id, await loadMap(id)])))
    const used = new Set()
    for (const map of Object.values(loaded)) {
        for (const { id, event } of map.events) {
            assert.ok(map.positions[id], `${id} has no marker in ${map.id}`)
            if (!event.onPlayerTouch) continue
            let destination
            await event.onPlayerTouch({ changeMap: (...args) => { destination = args } })
            const [target, { x, y }] = destination
            const name = id.replace(/\d+$/, '')
            used.add(name)
            const marker = loaded[target].positions[arrivals[name]]
            assert.deepEqual({ x, y }, { x: marker?.x, y: marker?.y }, `${id} in ${map.id}`)
            assert.ok(!isBlocked(loaded[target], { x, y }), `${id} leads into a wall`)
        }
    }
    assert.deepEqual([...used].sort(), Object.keys(arrivals).sort())
})
