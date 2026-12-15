import assert from 'node:assert/strict'
import { test } from 'node:test'
import { player as hooks } from '../../src/modules/main/player.ts'
import { getQuestStage, loadProgress, setProgress } from '../../src/modules/main/player-progress.ts'
import { createWorld } from '../helpers/player.mjs'

const quest = 'oaks-deployment'

test('the start menu shows the starter, and the codex after the quest', async () => {
    const player = createWorld().player()
    const open = async () => {
        await hooks.onInput(player, { action: 'escape' })
        return player.guis.get('start-menu').data
    }
    let menu = await open()
    assert.deepEqual([menu.starter, menu.codex], [null, false])
    await setProgress(player, { starter: 'Squirtle', quests: { [quest]: 'completed' } })
    menu = await open()
    assert.deepEqual([menu.starter.name, menu.codex], ['Squirtle', true])
})

test('the start menu opens when storage fails', async () => {
    const player = createWorld({ failStorage: true }).player()
    player.starter.set('Squirtle')
    await hooks.onInput(player, { action: 'escape' })
    assert.equal(player.guis.get('start-menu').data.starter.name, 'Squirtle')
})

test('the progress overlay changes and resets stored progress', async () => {
    const world = createWorld()
    const player = world.player()
    const toggle = () => hooks.onInput(player, { action: 'progress-overlay' })
    const stored = async () => {
        const { starter, quests } = await loadProgress(world.player())
        return { starter, quests }
    }
    await toggle()
    const overlay = player.guis.get('progress-overlay')
    assert.equal(overlay.data.quests[0].stage, 'not-started')

    await overlay.emit('set-starter', { starter: 'Charmander' })
    assert.equal(player.starter(), 'Charmander')
    assert.equal((await stored()).starter, 'Charmander')
    await overlay.emit('set-quest', { questId: quest, stage: 'completed' })
    assert.equal(getQuestStage(player, quest), 'completed')
    assert.equal((await stored()).quests[quest], 'completed')
    assert.equal(overlay.data.quests[0].stage, 'completed')

    await overlay.emit('reset')
    assert.equal(player.starter(), '')
    assert.equal(getQuestStage(player, quest), 'not-started')
    assert.deepEqual(await stored(), { starter: '', quests: { [quest]: 'not-started' } })
    await toggle()
    assert.equal(player.guis.size, 0)
})

test('the progress overlay shows storage errors', async () => {
    const player = createWorld({ failStorage: true }).player()
    await hooks.onInput(player, { action: 'progress-overlay' })
    assert.equal(player.guis.get('progress-overlay').data.error, true)
})
