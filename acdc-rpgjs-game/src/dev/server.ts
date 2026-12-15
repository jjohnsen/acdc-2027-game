import { Direction } from '@rpgjs/common'
import type { RpgPlayer, RpgServer } from '@rpgjs/server'
import { startWildBattle } from '../modules/main/battle'
import { species, type SpeciesName } from '../modules/main/battle/data'
import { maps } from '../modules/main/maps/index'
import { getQuestStage, resetProgress, setProgress } from '../modules/main/player-progress'
import { quests, type QuestId, type QuestProgress } from '../modules/main/quests'
import { starters, type StarterName } from '../modules/main/starters'
import { DEV_ACTION, DEV_RESULT, type DevRequest } from './protocol'

interface Box { x: number, y: number, width: number, height: number }
const SIZE = 12
const TILE = 16

const overlaps = (x: number, y: number, box: Box) =>
    x < box.x + box.width && x + SIZE > box.x && y < box.y + box.height && y + SIZE > box.y

function state(player: RpgPlayer) {
    const map = player.getCurrentMap()
    const events = (map?.getEvents() ?? []).map(event => ({
        name: event.name || event.id,
        x: Math.round(event.x()),
        y: Math.round(event.y()),
        distance: Math.hypot(event.x() - player.x(), event.y() - player.y())
    })).sort((a, b) => a.distance - b.distance)
    return {
        map: map?.id,
        x: Math.round(player.x()),
        y: Math.round(player.y()),
        direction: player.getDirection(),
        starter: player.starter(),
        quests: Object.fromEntries((Object.keys(quests) as QuestId[]).map(id => [id, getQuestStage(player, id)])),
        events
    }
}

async function jump(player: RpgPlayer, position: { x: number, y: number }, direction = player.getDirection()) {
    await player.teleport(position)
    player.changeDirection(direction)
    // Each sync repeats the last walked position, which would move the client back.
    const last = (player as unknown as { _lastFramePositions?: { position: object } })._lastFramePositions
    if (last) last.position = { ...last.position, ...position, direction }
}

// Stand on a free tile beside the marker and face it.
async function near(player: RpgPlayer, name: string) {
    const map = player.getCurrentMap()
    if (!map) throw new Error('Player is not on a map')
    const events = map.getEvents()
    const event = events.find(entry => entry.name === name || entry.id === name)
    const data = map.data() as { positions?: Record<string, { x: number, y: number }>, hitboxes?: (Box & { z?: number })[], width: number, height: number }
    const target = event ? { x: event.x(), y: event.y() } : data.positions?.[name]
    if (!target) throw new Error(`No marker "${name}" on ${map.id}. Known: ${events.map(entry => entry.name).join(', ')}`)
    const blocks: Box[] = [
        ...(data.hitboxes ?? []).filter(box => !box.z),
        ...events.map(entry => ({ x: entry.x(), y: entry.y(), width: SIZE, height: SIZE }))
    ]
    const sides = [
        [0, TILE, Direction.Up], [-TILE, 0, Direction.Right], [TILE, 0, Direction.Left], [0, -TILE, Direction.Down]
    ] as const
    for (const [dx, dy, direction] of sides) {
        const x = target.x + dx
        const y = target.y + dy
        if (x < 0 || y < 0 || x + SIZE > data.width || y + SIZE > data.height) continue
        if (blocks.some(box => overlaps(x, y, box))) continue
        return jump(player, { x, y }, direction)
    }
    throw new Error(`No free tile beside "${name}"`)
}

async function progress(player: RpgPlayer, request: { starter?: string, quests?: Record<string, string>, reset?: boolean }) {
    if (request.starter && !starters.some(entry => entry.name === request.starter)) {
        throw new Error(`Unknown starter. Known: ${starters.map(entry => entry.name).join(', ')}`)
    }
    for (const [id, stage] of Object.entries(request.quests ?? {})) {
        const stages: readonly string[] | undefined = quests[id as QuestId]?.stages
        if (!stages) throw new Error(`Unknown quest "${id}". Known: ${Object.keys(quests).join(', ')}`)
        if (!stages.includes(stage)) throw new Error(`Unknown stage "${stage}". Known: ${stages.join(', ')}`)
    }
    if (request.reset) await resetProgress(player)
    if (request.starter !== undefined || request.quests) {
        await setProgress(player, {
            starter: request.starter as StarterName | undefined,
            quests: request.quests as Partial<QuestProgress> | undefined
        })
    }
}

async function runDevCommand(player: RpgPlayer, request: DevRequest) {
    const reply = (data: object) => player.emit(DEV_RESULT, { requestId: request.requestId, ...data })
    try {
        if (request.command === 'goto') {
            if (!maps.some(map => map.id === request.map)) {
                throw new Error(`Unknown map "${request.map}". Known: ${maps.map(map => map.id).join(', ')}`)
            }
            const position = { x: request.x, y: request.y }
            if (request.map !== player.getCurrentMap()?.id) {
                // Reply first. The transfer closes this room's connection.
                reply({ transfer: true })
                await player.changeMap(request.map, position)
                return
            }
            await jump(player, position)
        }
        if (request.command === 'near') await near(player, request.name)
        if (request.command === 'battle') {
            if (!Object.hasOwn(species, request.species)) {
                throw new Error(`Unknown Pokémon "${request.species}". Known: ${Object.keys(species).join(', ')}`)
            }
            startWildBattle(player, { name: request.species as SpeciesName, level: request.level })
        }
        if (request.command === 'progress') await progress(player, request)
        reply({ state: state(player) })
    } catch (error) {
        reply({ error: error instanceof Error ? error.message : String(error) })
    }
}

export const devModule: RpgServer = {
    player: {
        onInput(player, { action, data }) {
            if (action === DEV_ACTION) return runDevCommand(player, data as DevRequest)
        }
    }
}
