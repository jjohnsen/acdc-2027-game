import type { StarterName } from '../starters'

// Stats, moves and matchups from FireRed. Starters know one move of their own type
// from the beginning. Status conditions and held items do not exist yet.
export type Type = 'normal' | 'fire' | 'water' | 'grass' | 'flying' | 'poison' | 'ground'
export type Stage = 'attack' | 'defense' | 'accuracy'

export interface Move {
    name: string
    type: Type
    power: number
    accuracy: number
    pp: number
    // The target's stat that drops one stage.
    lowers?: Stage
}

export const moves = {
    tackle: { name: 'TACKLE', type: 'normal', power: 35, accuracy: 95, pp: 35 },
    scratch: { name: 'SCRATCH', type: 'normal', power: 40, accuracy: 100, pp: 35 },
    growl: { name: 'GROWL', type: 'normal', power: 0, accuracy: 100, pp: 40, lowers: 'attack' },
    tailWhip: { name: 'TAIL WHIP', type: 'normal', power: 0, accuracy: 100, pp: 30, lowers: 'defense' },
    sandAttack: { name: 'SAND-ATTACK', type: 'ground', power: 0, accuracy: 100, pp: 15, lowers: 'accuracy' },
    vineWhip: { name: 'VINE WHIP', type: 'grass', power: 35, accuracy: 100, pp: 10 },
    ember: { name: 'EMBER', type: 'fire', power: 40, accuracy: 100, pp: 25 },
    bubble: { name: 'BUBBLE', type: 'water', power: 20, accuracy: 100, pp: 30 }
} satisfies Record<string, Move>
export type MoveId = keyof typeof moves

export interface Species {
    types: readonly Type[]
    hp: number
    attack: number
    defense: number
    specialAttack: number
    specialDefense: number
    speed: number
    // The level that teaches each move.
    learns: readonly (readonly [number, MoveId])[]
}

export const species = {
    Bulbasaur: {
        types: ['grass', 'poison'], hp: 45, attack: 49, defense: 49, specialAttack: 65, specialDefense: 65, speed: 45,
        learns: [[1, 'tackle'], [1, 'growl'], [1, 'vineWhip']]
    },
    Charmander: {
        types: ['fire'], hp: 39, attack: 52, defense: 43, specialAttack: 60, specialDefense: 50, speed: 65,
        learns: [[1, 'scratch'], [1, 'growl'], [1, 'ember']]
    },
    Squirtle: {
        types: ['water'], hp: 44, attack: 48, defense: 65, specialAttack: 50, specialDefense: 64, speed: 43,
        learns: [[1, 'tackle'], [1, 'tailWhip'], [1, 'bubble']]
    },
    Pidgey: {
        types: ['normal', 'flying'], hp: 40, attack: 45, defense: 40, specialAttack: 35, specialDefense: 35, speed: 56,
        learns: [[1, 'tackle'], [5, 'sandAttack']]
    },
    Rattata: {
        types: ['normal'], hp: 30, attack: 56, defense: 35, specialAttack: 25, specialDefense: 35, speed: 72,
        learns: [[1, 'tackle'], [1, 'tailWhip']]
    }
} satisfies Record<StarterName, Species> & Record<string, Species>
export type SpeciesName = keyof typeof species

export const starterLevel = 5

// Attacking type, then the defending types that change the damage. The rest are × 1.
export const matchups: Partial<Record<Type, Partial<Record<Type, number>>>> = {
    fire: { fire: 0.5, water: 0.5, grass: 2 },
    water: { fire: 2, water: 0.5, grass: 0.5, ground: 2 },
    grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5 },
    flying: { grass: 2 },
    poison: { grass: 2, poison: 0.5, ground: 0.5 },
    ground: { fire: 2, grass: 0.5, poison: 2, flying: 0 }
}

// FireRed splits physical and special by type, not by move.
export const specialTypes: readonly Type[] = ['fire', 'water', 'grass']

export interface WildPokemon { name: SpeciesName, level: number }

// Chance per new tile of tall grass, and the share of each Pokémon. Both from Route 1.
export const encounterChance = 21 * 16 / 2880
export const routeOne: readonly (WildPokemon & { share: number })[] = [
    { name: 'Pidgey', level: 3, share: 35 },
    { name: 'Rattata', level: 3, share: 35 },
    { name: 'Pidgey', level: 2, share: 10 },
    { name: 'Rattata', level: 2, share: 10 },
    { name: 'Pidgey', level: 4, share: 4 },
    { name: 'Rattata', level: 4, share: 5 },
    { name: 'Pidgey', level: 5, share: 1 }
]
