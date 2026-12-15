import type { RpgMap, RpgPlayer } from '@rpgjs/server'
import { encounterChance, moves, routeOne, starterLevel, type WildPokemon } from './data'
import { Battle, type BattleAction, type BattleEvent, type Random } from './rules'

export const BATTLE_ID = 'battle'

// Where a beaten player wakes up: inside the door of Oak's lab.
const rescue = { map: 'oaks-lab', x: 98, y: 178 }
const RESCUED = 'rescued'

// What the battle screen shows. The browser plays `events`, then asks for a choice.
function view(player: RpgPlayer, battle: Battle, events: BattleEvent[], turn: number) {
    const { foe, ally } = battle
    return {
        turn,
        events,
        over: battle.outcome ?? '',
        position: { x: player.x(), y: player.y() },
        foe: { name: foe.species.toUpperCase(), picture: foe.species.toLowerCase(), level: foe.level, hp: foe.hp, maxHp: foe.maxHp },
        ally: ally
            ? { name: ally.species.toUpperCase(), picture: ally.species.toLowerCase(), level: ally.level, hp: ally.hp, maxHp: ally.maxHp }
            : { name: 'YOU', graphic: String(player.graphics()[0]), level: 1, hp: battle.outcome ? 0 : 11, maxHp: 11 },
        moves: ally?.moves.map(({ id, pp }) => ({ name: moves[id].name, type: moves[id].type.toUpperCase(), pp, maxPp: moves[id].pp })) ?? []
    }
}

export function startWildBattle(player: RpgPlayer, wild: WildPokemon, random: Random = Math.random) {
    const starter = player.starter()
    const battle = new Battle(wild, starter ? { name: starter, level: starterLevel } : null, random)
    let turn = 0
    if (player.getGui(BATTLE_ID)) player.removeGui(BATTLE_ID)
    const gui = player.gui(BATTLE_ID)
    gui.on('act', (choice: BattleAction) => {
        const events = battle.act(choice ?? {})
        if (events) gui.update(view(player, battle, events, ++turn))
    })
    // The browser has played the last events.
    gui.on('done', async () => {
        if (!battle.outcome) return
        // Also lets the player move again. The next map would keep the block.
        player.removeGui(BATTLE_ID)
        if (battle.outcome !== 'lost' && battle.outcome !== 'mauled') return
        player.setVariable(RESCUED, battle.outcome)
        await player.changeMap(rescue.map, { x: rescue.x, y: rescue.y })
    })
    void gui.open(view(player, battle, battle.start(), turn), { blockPlayerInput: true })
}

// What Oak says to a player who was just carried in. Only once.
export function rescueGreeting(player: RpgPlayer) {
    const outcome = player.getVariable(RESCUED)
    if (!outcome) return
    player.setVariable(RESCUED, '')
    return outcome === 'mauled'
        ? "You're awake! We found most of you in the tall grass. Choose a Pokémon from the table BEFORE you go back. My aide is out of mops."
        : `You and ${player.starter()} are patched and back online. Even legends need a rollback now and then.`
}

export function rollWild(random: Random = Math.random): WildPokemon {
    let roll = random() * 100
    const { name, level } = routeOne.find(entry => (roll -= entry.share) < 0) ?? routeOne[0]
    return { name, level }
}

interface TiledData {
    parsedMap?: {
        width: number
        layers: { data?: number[] }[]
        tilesets: { firstgid: number, tiles?: { id: number, properties?: { tallGrass?: boolean } }[] }[]
    }
}
const grassByMap = new WeakMap<object, Set<number>>()

// Tile indexes with the `tallGrass` property, which is set on the tileset in Map Studio.
export function tallGrass(data: TiledData) {
    let grass = grassByMap.get(data)
    if (!grass) {
        const { layers = [], tilesets = [] } = data.parsedMap ?? {}
        const gids = new Set(tilesets.flatMap(({ firstgid, tiles = [] }) =>
            tiles.filter(tile => tile.properties?.tallGrass).map(tile => firstgid + tile.id)))
        grass = new Set(layers.flatMap(({ data = [] }) => data.flatMap((gid, index) => gids.has(gid) ? [index] : [])))
        grassByMap.set(data, grass)
    }
    return grass
}

const lastTile = new WeakMap<RpgPlayer, { x: number, y: number }>()

// RPGJS 5.4.2 never calls the player's onMove hook, so look at each player after a tick.
export function checkTallGrass(map: RpgMap, random: Random = Math.random) {
    const data = map.data() as TiledData | undefined
    if (!data?.parsedMap) return
    const grass = tallGrass(data)
    if (!grass.size) return
    for (const player of map.getPlayers()) {
        // The middle of the 12 x 12 hitbox.
        const tile = { x: Math.floor((player.x() + 6) / 16), y: Math.floor((player.y() + 6) / 16) }
        const last = lastTile.get(player)
        if (last?.x === tile.x && last.y === tile.y) continue
        lastTile.set(player, tile)
        // Logging in or jumping into the grass is not a step.
        if (!last || Math.abs(last.x - tile.x) + Math.abs(last.y - tile.y) > 2) continue
        if (!player.canMove || !grass.has(tile.y * data.parsedMap.width + tile.x)) continue
        // Nothing stops players without a Pokémon. Their first step is their last.
        if (!player.starter() || random() < encounterChance) startWildBattle(player, rollWild(random), random)
    }
}
