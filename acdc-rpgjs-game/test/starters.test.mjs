import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tsImport } from 'tsx/esm/api'

const { starters, chooseStarter, oakGreeting } = await tsImport('../src/modules/main/starters.ts', import.meta.url)
const { palletTown } = await tsImport('../src/modules/main/maps/pallet-town.ts', import.meta.url)

function challenger(answer) {
    let partner = ''
    const starter = () => partner
    starter.set = name => { partner = name }
    const dialogue = []
    return {
        starter, dialogue,
        showChoices(message, choices) {
            assert.deepEqual(choices.map(choice => choice.text), ['No', 'Yes'])
            dialogue.push({ message })
            return choices.find(choice => choice.text === answer) ?? null
        },
        showText(message, options) {
            dialogue.push({ message, speaker: options?.speaker })
        }
    }
}

test('No and cancellation leave all three starters available', async () => {
    for (const answer of ['No', null]) {
        const player = challenger(answer)
        for (const starter of starters) await chooseStarter(player, starter)
        assert.equal(player.starter(), '')
        assert.equal(player.dialogue.length, 3)
        for (const name of ['Bulbasaur', 'Squirtle', 'Charmander']) assert.ok(oakGreeting(player).includes(name))
    }
})

test('each ball gives two challengers independent choices and ordered reactions', async () => {
    for (const starter of starters) {
        const first = challenger('Yes')
        const second = challenger('Yes')
        await chooseStarter(first, starter)
        assert.equal(second.starter(), '')
        await chooseStarter(second, starter)
        for (const player of [first, second]) {
            assert.equal(player.starter(), starter.name)
            const [prompt, oak, rival] = player.dialogue
            for (const detail of [starter.name, starter.type, starter.description]) assert.ok(prompt.message.includes(detail))
            assert.equal(oak.speaker, 'Professor Oak')
            assert.equal(rival.speaker, 'Rival Challenger')
            assert.ok(oak.message.includes(starter.name))
            assert.ok(rival.message.includes(starter.name))
            assert.ok(oakGreeting(player).includes(starter.name))
            await chooseStarter(player, starters.find(other => other !== starter))
            assert.equal(player.starter(), starter.name)
        }
    }
})

test('Pallet Town Professor Oak changes dialogue after choosing a starter and collecting the package', async () => {
    const oak = palletTown.events.find(entry => entry.id === 'LOCALID_PALLET_PROF_OAK')
    const player = challenger('Yes')
    const variables = new Map()
    player.getVariable = key => variables.get(key)
    player.playSound = () => {}

    await oak.event.onAction.call({}, player)
    assert.match(player.dialogue.at(-1).message, /Visit my lab/)

    player.starter.set('Bulbasaur')
    await oak.event.onAction.call({}, player)
    assert.match(player.dialogue.at(-1).message, /Bulbasaur/)
    assert.match(player.dialogue.at(-1).message, /Viridian City/)

    variables.set('quest:oaks-deployment', 'collected')
    await oak.event.onAction.call({}, player)
    assert.match(player.dialogue.at(-1).message, /inside the lab/i)
})