import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getQuestStage, loadProgress, selectStarter } from '../../src/modules/main/player-progress.ts'
import { onMartClerkAction, onOakAction } from '../../src/modules/main/quests/oaks-deployment/index.ts'
import { findEvent } from '../helpers/maps.mjs'
import { act, createWorld } from '../helpers/player.mjs'

const quest = 'oaks-deployment'
const oak = {}
const count = (players, line) => players.flatMap(player => player.texts()).filter(text => text === line).length

test('the package goes from the clerk to Oak once per account', async () => {
    const world = createWorld()
    const first = world.player('first')
    const other = world.player('other')
    await onMartClerkAction(first)
    assert.match(first.texts()[0], /starter Pokémon/)
    assert.equal(await onOakAction(first, oak), false)

    await selectStarter(first, 'Bulbasaur')
    await Promise.all([onMartClerkAction(first), onMartClerkAction(first)])
    assert.equal(getQuestStage(first, quest), 'collected')
    assert.equal(count([first], "OAK'S DEPLOYMENT PACKAGE"), 1)
    await onMartClerkAction(first)
    assert.match(first.texts().at(-1), /Still carrying/)

    const secondLogin = world.player('first')
    await loadProgress(secondLogin)
    assert.equal(secondLogin.starter(), 'Bulbasaur')
    await Promise.all([onOakAction(first, oak), onOakAction(secondLogin, oak)])
    assert.equal(getQuestStage(first, quest), 'completed')
    assert.equal(count([first, secondLogin], 'You received the ACDC CODEX!'), 1)
    assert.equal(await onOakAction(first, oak), false)
    await onMartClerkAction(first)
    assert.match(first.texts().at(-1), /pipeline is finally green/)
    assert.equal((await loadProgress(other)).quests[quest], 'not-started')
})

test('the clerk keeps the package when storage fails', async () => {
    const player = createWorld({ failStorage: true }).player()
    player.starter.set('Squirtle')
    await onMartClerkAction(player)
    assert.match(player.texts().at(-1), /unavailable/)
    assert.equal(getQuestStage(player, quest), 'not-started')
})

test('the mart counter and both Oaks follow the quest', async () => {
    const player = createWorld().player()
    const townOak = findEvent('pallet-town', 'LOCALID_PALLET_PROF_OAK')
    const labOak = findEvent('oaks-lab', 'LOCALID_OAKS_LAB_PROF_OAK')
    await act(player, townOak)
    assert.match(player.texts().at(-1), /Visit my lab/)
    await selectStarter(player, 'Squirtle')
    await act(player, townOak)
    assert.match(player.texts().at(-1), /Squirtle.*Viridian City/)

    await act(player, findEvent('viridian-city-mart', 'MartCounter'))
    assert.equal(getQuestStage(player, quest), 'collected')
    await act(player, townOak)
    assert.match(player.texts().at(-1), /inside the lab/)
    await act(player, labOak)
    assert.equal(getQuestStage(player, quest), 'completed')
    const oakLines = player.dialogue.filter(line => line.speaker === 'Professor Oak')
    assert.ok(oakLines.every(line => line.face?.id === 'thoms.s-portrait'), 'Oak always shows his portrait')
    await act(player, labOak)
    assert.match(player.texts().at(-1), /Squirtle/)
})
