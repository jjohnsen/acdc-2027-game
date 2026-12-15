import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chooseStarter, oakGreeting, starters } from '../../src/modules/main/starters.ts'
import { createWorld } from '../helpers/player.mjs'

test('No and cancel leave all three starters available', async () => {
    for (const answer of ['no', undefined]) {
        const player = createWorld().player('player', { answer })
        for (const starter of starters) await chooseStarter(player, starter)
        assert.equal(player.starter(), '')
        assert.equal(player.dialogue.length, 3)
        for (const { name } of starters) assert.ok(oakGreeting(player).includes(name))
    }
})

test('each player gets the starter they choose and keeps it', async () => {
    for (const starter of starters) {
        const world = createWorld()
        const first = world.player('first', { answer: 'yes' })
        const second = world.player('second', { answer: 'yes' })
        await chooseStarter(first, starter)
        assert.equal(second.starter(), '')
        await chooseStarter(second, starter)
        for (const player of [first, second]) {
            assert.equal(player.starter(), starter.name)
            const [prompt, oak, rival] = player.dialogue
            for (const detail of [starter.name, starter.type, starter.description]) assert.ok(prompt.text.includes(detail))
            assert.ok(oak.face && rival.face)
            assert.deepEqual([oak.speaker, rival.speaker], ['Professor Oak', 'Rival Challenger'])
            assert.ok(oakGreeting(player).includes(starter.name))
            await chooseStarter(player, starters.find(other => other !== starter))
            assert.equal(player.starter(), starter.name)
        }
    }
})

test('a storage failure leaves the player without a starter', async () => {
    const player = createWorld({ failStorage: true }).player('player', { answer: 'yes' })
    await chooseStarter(player, starters[0])
    assert.equal(player.starter(), '')
    assert.match(player.texts().at(-1), /try again/)
})
