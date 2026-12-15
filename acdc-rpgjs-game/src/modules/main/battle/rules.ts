import { matchups, moves, species, specialTypes, type Move, type MoveId, type SpeciesName, type Stage, type Type, type WildPokemon } from './data'

export type Random = () => number
export type Side = 'foe' | 'ally'
export type Outcome = 'won' | 'lost' | 'ran' | 'mauled'
export type BattleAction = { action: 'fight', move?: number } | { action: 'bag' | 'pokemon' | 'run' }

// What the browser plays, in order.
export type BattleEvent =
    | { type: 'message', text: string }
    | { type: 'attack', side: Side, move: MoveId }
    | { type: 'hp', side: Side, hp: number, hit?: 'weak' | 'normal' | 'strong' }
    | { type: 'faint', side: Side }
    | { type: 'cry', side: Side }
    | { type: 'sound', sound: 'send-out' | 'stat-down' | 'flee' | 'failure' }
    | { type: 'blood' }

export interface Battler {
    species: SpeciesName
    // With the prefix used in messages, such as "Wild RATTATA".
    title: string
    level: number
    hp: number
    maxHp: number
    stages: Record<Stage, number>
    moves: { id: MoveId, pp: number }[]
}

const message = (text: string): BattleEvent => ({ type: 'message', text })
const pick = <T>(list: readonly T[], random: Random) => list[Math.floor(random() * list.length)]

function createBattler(name: SpeciesName, level: number, wild: boolean): Battler {
    const maxHp = Math.floor(2 * species[name].hp * level / 100) + level + 10
    const learned = species[name].learns.filter(([at]) => at <= level).slice(-4)
    return {
        species: name,
        title: (wild ? 'Wild ' : '') + name.toUpperCase(),
        level,
        hp: maxHp,
        maxHp,
        stages: { attack: 0, defense: 0, accuracy: 0 },
        moves: learned.map(([, id]) => ({ id, pp: moves[id].pp }))
    }
}

type Stat = 'attack' | 'defense' | 'specialAttack' | 'specialDefense' | 'speed'
const stat = (battler: Battler, name: Stat) => Math.floor(2 * species[battler.species][name] * battler.level / 100) + 5
const staged = (value: number, stage: number) => Math.floor(stage < 0 ? value * 2 / (2 - stage) : value * (2 + stage) / 2)

export const effectiveness = (type: Type, target: SpeciesName) =>
    (species[target].types as readonly Type[]).reduce((total, defending) => total * (matchups[type]?.[defending] ?? 1), 1)

export function damage(attacker: Battler, defender: Battler, move: Move, critical: boolean, roll: number) {
    const factor = effectiveness(move.type, defender.species)
    if (!factor) return 0
    const special = specialTypes.includes(move.type)
    // Only physical stats have stages so far. A critical hit ignores a lowered attack.
    const attack = special ? stat(attacker, 'specialAttack')
        : staged(stat(attacker, 'attack'), critical ? Math.max(0, attacker.stages.attack) : attacker.stages.attack)
    const defense = special ? stat(defender, 'specialDefense')
        : staged(stat(defender, 'defense'), critical ? Math.min(0, defender.stages.defense) : defender.stages.defense)
    let result = Math.floor(Math.floor(attack * move.power * (Math.floor(2 * attacker.level / 5) + 2) / defense) / 50) + 2
    if (critical) result *= 2
    if ((species[attacker.species].types as readonly Type[]).includes(move.type)) result = Math.floor(result * 1.5)
    // The random part is 85 to 100 percent.
    result = Math.floor(Math.floor(result * factor) * (100 - Math.floor(roll * 16)) / 100)
    return Math.max(1, result)
}

// One battle against a wild Pokémon. Without a starter, the Challenger fights in person.
export class Battle {
    readonly foe: Battler
    readonly ally: Battler | null
    outcome?: Outcome
    private escapes = 0

    constructor(wild: WildPokemon, starter: { name: SpeciesName, level: number } | null, private readonly random: Random = Math.random) {
        this.foe = createBattler(wild.name, wild.level, true)
        this.ally = starter && createBattler(starter.name, starter.level, false)
    }

    start(): BattleEvent[] {
        return [
            { type: 'cry', side: 'foe' },
            message(`${this.foe.title} appeared!`),
            ...this.ally ? [
                { type: 'sound', sound: 'send-out' } as const,
                { type: 'cry', side: 'ally' } as const,
                message(`Go! ${this.ally.title}!`)
            ] : [
                message('Go! ...\nYou have no POKéMON.'),
                message('You step into the tall grass yourself.\nBold strategy.')
            ]
        ]
    }

    // Returns nothing when the action is not possible. It comes from the browser.
    act(choice: BattleAction): BattleEvent[] | undefined {
        if (this.outcome) return
        if (!this.ally) return this.maul(choice.action)
        if (choice.action === 'bag') return [message('Your BAG is empty.\nProcurement is still reviewing it.')]
        if (choice.action === 'pokemon') return [message(`${this.ally.title} is already out there,\ndoing all the work.`)]
        if (choice.action === 'run') return this.run()
        const move = choice.action === 'fight' && Number.isInteger(choice.move) && this.ally.moves[choice.move!]
        if (!move) return
        if (!move.pp) return [message("There's no PP left for this move!")]
        const mine = () => this.attack('ally', move)
        const theirs = () => this.foeAttack()
        const [ally, foe] = [stat(this.ally, 'speed'), stat(this.foe, 'speed')]
        const first = ally > foe || (ally === foe && this.random() < 0.5)
        const events = first ? mine() : theirs()
        if (!this.outcome) events.push(...(first ? theirs() : mine()))
        return events
    }

    private foeAttack() {
        return this.attack('foe', pick(this.foe.moves, this.random))
    }

    private attack(side: Side, slot: { id: MoveId, pp: number }): BattleEvent[] {
        const [attacker, target, targetSide] = side === 'ally' ? [this.ally!, this.foe, 'foe' as const] : [this.foe, this.ally!, 'ally' as const]
        const move: Move = moves[slot.id]
        slot.pp = Math.max(0, slot.pp - 1)
        const events = [message(`${attacker.title} used\n${move.name}!`)]
        const accuracy = attacker.stages.accuracy
        const chance = move.accuracy * (accuracy < 0 ? 3 / (3 - accuracy) : (3 + accuracy) / 3)
        if (this.random() * 100 >= chance) return [...events, message(`${attacker.title}'s\nattack missed!`)]

        if (move.lowers) {
            if (target.stages[move.lowers] <= -6) {
                return [...events, message(`${target.title}'s ${move.lowers.toUpperCase()}\nwon't go any lower!`)]
            }
            target.stages[move.lowers]--
            return [
                ...events,
                { type: 'attack', side, move: slot.id },
                { type: 'sound', sound: 'stat-down' },
                message(`${target.title}'s ${move.lowers.toUpperCase()}\nfell!`)
            ]
        }

        const critical = this.random() < 1 / 16
        const factor = effectiveness(move.type, target.species)
        if (!factor) return [...events, message(`It doesn't affect\n${target.title}...`)]
        target.hp = Math.max(0, target.hp - damage(attacker, target, move, critical, this.random()))
        const hit = factor > 1 ? 'strong' : factor < 1 ? 'weak' : 'normal'
        events.push({ type: 'attack', side, move: slot.id }, { type: 'hp', side: targetSide, hp: target.hp, hit })
        if (critical) events.push(message('A critical hit!'))
        if (factor > 1) events.push(message("It's super effective!"))
        if (factor < 1) events.push(message("It's not very effective..."))
        if (target.hp) return events

        events.push({ type: 'faint', side: targetSide }, message(`${target.title}\nfainted!`))
        if (side === 'ally') {
            this.outcome = 'won'
            events.push(message('You won! Full bragging rights granted.\nHackathon points: still zero.'))
        } else {
            this.outcome = 'lost'
            events.push({ type: 'sound', sound: 'failure' }, message('You have no more POKéMON that can fight!\nRolling back to the last stable version...'))
        }
        return events
    }

    private run(): BattleEvent[] {
        const [ally, foe] = [stat(this.ally!, 'speed'), stat(this.foe, 'speed')]
        const escaped = ally >= foe || Math.floor(ally * 128 / foe) + this.escapes * 30 > Math.floor(this.random() * 256)
        this.escapes++
        if (!escaped) return [message("Can't escape!"), ...this.foeAttack()]
        this.outcome = 'ran'
        return [{ type: 'sound', sound: 'flee' }, message('Got away safely!')]
    }

    // Any choice ends the same way.
    private maul(action: BattleAction['action']): BattleEvent[] | undefined {
        const name = this.foe.title
        const attempts = {
            fight: `You used CONSTRUCTIVE FEEDBACK!\nIt doesn't affect ${name}...`,
            bag: `You search your BAG for a weapon.\nYou find a lanyard and two stickers.`,
            pokemon: "You check your POKéMON.\nThere are none. That is the problem.",
            run: 'You try to run!\nYour conference tote gets stuck in the grass.'
        }
        if (!Object.hasOwn(attempts, action)) return
        this.outcome = 'mauled'
        return [
            message(attempts[action]),
            message(`${name} used\nTACKLE!`),
            { type: 'attack', side: 'foe', move: 'tackle' },
            { type: 'blood' },
            { type: 'hp', side: 'ally', hp: 0 },
            message("A critical hit!\nIt's super effective!"),
            { type: 'cry', side: 'foe' },
            message("Oh no. It's on the camera."),
            { type: 'sound', sound: 'failure' },
            message('You fainted!\nMostly in that direction.')
        ]
    }
}
