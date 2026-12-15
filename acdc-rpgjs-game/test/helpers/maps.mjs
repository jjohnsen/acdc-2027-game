// Load exported maps the way RPGJS does, with events and collisions.
import { readFileSync } from 'node:fs'
import { TiledParser } from '@canvasengine/tiled'
import { provideTiledMap } from '@rpgjs/tiledmap/server'
import { maps } from '../../src/modules/main/maps/index.ts'

const parse = file => new TiledParser(readFileSync(new URL('../../src/tiled/' + file, import.meta.url), 'utf8'))

export const findEvent = (mapId, name) => maps.find(map => map.id === mapId).events.find(event => event.id === name)

export async function loadMap(id) {
    const parsedMap = parse(id + '.tmx').parseMap()
    for (const tileset of parsedMap.tilesets) Object.assign(tileset, parse(tileset.source).parseTileset())
    const data = { ...maps.find(map => map.id === id), parsedMap }
    const room = { getPlayers: () => [] }
    const hooks = provideTiledMap().find(provider => provider.meta.server).useValue.server.map
    await hooks.onBeforeUpdate(data, room)
    hooks.onPhysicsInit(room, { mapData: data })
    return data
}

export const layerOf = (map, name) => map.parsedMap.layers.find(layer => layer.name === name)

// Tile indexes that block walking at ground level.
export const blockedTiles = map => new Set(map.hitboxes.filter(box => box.z === 0)
    .map(box => box.y / 16 * map.parsedMap.width + box.x / 16))

export function reachableTiles({ parsedMap: { width, height } }, blocked, { x, y }) {
    const reachable = new Set([Math.floor(y / 16) * width + Math.floor(x / 16)])
    for (const index of reachable) {
        for (const next of [index - width, index + width, index - 1, index + 1]) {
            if (next < 0 || next >= width * height || blocked.has(next)) continue
            if (Math.abs(next % width - index % width) <= 1) reachable.add(next)
        }
    }
    return reachable
}

// Whether a 12 x 12 hitbox at this position touches a blocking tile.
export const isBlocked = (map, { x, y }) => map.hitboxes.some(box => box.z === 0 &&
    box.x < x + 12 && box.x + box.width > x && box.y < y + 12 && box.y + box.height > y)
