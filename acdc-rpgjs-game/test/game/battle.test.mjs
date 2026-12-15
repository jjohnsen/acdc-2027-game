import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { checkTallGrass, rollWild, startWildBattle, tallGrass } from '../../src/modules/main/battle/index.ts'
import { moves, routeOne, species, starterLevel } from '../../src/modules/main/battle/data.ts'
import { Battle, damage, effectiveness } from '../../src/modules/main/battle/rules.ts'
import { player as hooks } from '../../src/modules/main/player.ts'
import { starters } from '../../src/modules/main/starters.ts'
import { loadMap } from '../helpers/maps.mjs'
import { createWorld } from '../helpers/player.mjs'

const middle = () => 0.5
const texts = events => events.filter(event => event.type === 'message').map(event => event.text).join('\n')
const battle = (name, level = 3, starter = 'Charmander', random = middle) =>
    new Battle({ name, level }, starter && { name: starter, level: starterLevel }, random)

// A player in a battle, with the battle screen's side of the conversation.
function fighter(starter, wild, random = middle) {
    const player = createWorld().player()
    player.x = player.y = () => 0
    player.starter.set(starter)
    player.changeMap = async (map, position) => { player.movedTo = { map, ...position } }
    startWildBattle(player, wild, random)
    return { player, gui: player.guis.get('battle') }
}

test('stats and damage match FireRed', () => {
    const { ally, foe } = battle('Rattata')
    assert.deepEqual([ally.maxHp, foe.maxHp], [18, 14])
    assert.deepEqual(ally.moves.map(move => move.id), ['scratch', 'growl', 'ember'])
    // Ember: special, same type × 1.5, then 100 or 85 percent.
    assert.deepEqual([0, 0.99].map(roll => damage(ally, foe, moves.ember, false, roll)), [10, 8])
    assert.equal(damage(ally, foe, moves.ember, true, 0), 21)
})

test('type matchups multiply for two types', () => {
    assert.equal(effectiveness('grass', 'Squirtle'), 2)
    assert.equal(effectiveness('grass', 'Bulbasaur'), 0.25)
    assert.equal(effectiveness('ground', 'Pidgey'), 0)
})

test('the faster Pokémon attacks first, and a fainted one does not attack', () => {
    const fight = battle('Rattata', 2)
    const first = fight.act({ action: 'fight', move: 2 })
    assert.ok(texts(first).startsWith('CHARMANDER used\nEMBER!'))
    assert.match(texts(first), /Wild RATTATA used/)
    const second = texts(fight.act({ action: 'fight', move: 2 }))
    assert.match(second, /Wild RATTATA\nfainted!/)
    assert.doesNotMatch(second, /Wild RATTATA used/)
    assert.equal(fight.outcome, 'won')
    assert.equal(fight.act({ action: 'fight', move: 0 }), undefined)
})

test('moves lower stats down to a limit and use up PP', () => {
    const fight = battle('Rattata')
    fight.foe.moves = [{ id: 'tailWhip', pp: 30 }]
    for (let turn = 0; turn < 6; turn++) fight.act({ action: 'fight', move: 1 })
    assert.equal(fight.foe.stages.attack, -6)
    assert.match(texts(fight.act({ action: 'fight', move: 1 })), /ATTACK\nwon't go any lower/)
    assert.equal(fight.ally.moves[1].pp, 33)
    fight.ally.moves[1].pp = 0
    assert.match(texts(fight.act({ action: 'fight', move: 1 })), /no PP left/)
})

test('a slower Pokémon can fail to run, but not forever', () => {
    const slow = battle('Rattata', 5, 'Squirtle', () => 0.6)
    assert.match(texts(slow.act({ action: 'run' })), /Can't escape!/)
    for (let turn = 0; turn < 3 && !slow.outcome; turn++) slow.act({ action: 'run' })
    assert.equal(slow.outcome, 'ran')
})

test('the server ignores choices that the battle does not offer', () => {
    for (const choice of [{}, { action: 'win' }, { action: 'fight' }, { action: 'fight', move: 9 }, { action: 'fight', move: 'length' }]) {
        assert.equal(battle('Pidgey').act(choice), undefined)
    }
    assert.equal(battle('Pidgey', 3, null).act({ action: 'toString' }), undefined)
})

test('without a Pokémon, every choice ends in blood and a visit to the lab', async () => {
    for (const action of ['fight', 'bag', 'pokemon', 'run']) {
        const { player, gui } = fighter('', { name: 'Rattata', level: 2 })
        assert.match(texts(gui.data.events), /You have no POKéMON/)
        await gui.emit('done')
        assert.ok(player.guis.has('battle'), 'the battle cannot be closed early')
        gui.emit('act', { action })
        assert.equal(gui.data.over, 'mauled')
        assert.ok(gui.data.events.some(event => event.type === 'blood'))
        await gui.emit('done')
        assert.ok(!player.guis.has('battle'))
        assert.equal(player.movedTo.map, 'oaks-lab')

        hooks.onJoinMap(player, { id: 'oaks-lab' })
        hooks.onJoinMap(player, { id: 'oaks-lab' })
        assert.match(player.dialogue[0].text, /most of you/)
        assert.doesNotMatch(player.dialogue[1].text, /most of you/)
    }
})

test('a player whose starter loses wakes up in the lab, and a winner stays', async () => {
    const lost = fighter('Squirtle', { name: 'Rattata', level: 60 }, () => 0.2)
    lost.gui.emit('act', { action: 'fight', move: 0 })
    assert.equal(lost.gui.data.over, 'lost')
    await lost.gui.emit('done')
    hooks.onJoinMap(lost.player, { id: lost.player.movedTo.map })
    assert.match(lost.player.dialogue[0].text, /Squirtle/)

    const won = fighter('Charmander', { name: 'Rattata', level: 2 })
    while (!won.gui.data.over) won.gui.emit('act', { action: 'fight', move: 2 })
    assert.equal(won.gui.data.over, 'won')
    await won.gui.emit('done')
    assert.equal(won.player.movedTo, undefined)
})

test('tall grass starts battles: always without a Pokémon, sometimes with one', async () => {
    const data = await loadMap('pallet-town')
    const grass = tallGrass(data)
    const { width } = data.parsedMap
    const index = [...grass].find(index => !grass.has(index - 1))
    assert.equal(grass.size, 178)
    const at = tile => ({ x: () => tile % width * 16 + 2, y: () => Math.floor(tile / width) * 16 + 2 })
    const enter = (starter, random, from = index - 1) => {
        const player = createWorld().player()
        player.canMove = true
        player.starter.set(starter)
        const map = { data: () => data, getPlayers: () => [player] }
        for (const tile of [from, index]) {
            Object.assign(player, at(tile))
            checkTallGrass(map, random)
        }
        return player.guis.has('battle')
    }
    assert.equal(enter('', () => 0.99), true)
    assert.equal(enter('Squirtle', () => 0.05), true)
    assert.equal(enter('Squirtle', () => 0.2), false)
    assert.equal(enter('', () => 0, index - 10), false, 'jumping into the grass is not a step')
})

test('Route 1 shares add up, and every Pokémon has its picture', () => {
    assert.equal(routeOne.reduce((sum, entry) => sum + entry.share, 0), 100)
    assert.deepEqual([rollWild(() => 0), rollWild(() => 0.999)], [{ name: 'Pidgey', level: 3 }, { name: 'Pidgey', level: 5 }])
    const picture = name => existsSync(new URL(`../../public/battle/${name.toLowerCase()}.png`, import.meta.url))
    for (const { name } of routeOne) assert.ok(picture(name + '-front'), name)
    for (const { name } of starters) assert.ok(species[name] && picture(name + '-back'), name)
})
