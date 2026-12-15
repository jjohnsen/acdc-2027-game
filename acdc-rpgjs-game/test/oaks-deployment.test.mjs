import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { tsImport } from 'tsx/esm/api'

const { PlayerProgressObject, registerProgressServer, progressStore, applyProgress, getQuestStage,
    oaksDeployment, questVariableKey, toggleProgressOverlay, PROGRESS_OVERLAY_ID,
    onMartClerkAction, onOakAction, isCodexUnlocked, playerHooks, startPosition, moduleServer } = await tsImport('./oaks-deployment-fixture.ts', import.meta.url)

function makeStorage() {
    let value
    let tail = Promise.resolve()
    const storage = {
        get: async () => structuredClone(value),
        put: async (key, next) => { value = structuredClone(next) },
        transaction(callback) {
            const result = tail.then(() => callback(storage))
            tail = result.then(() => {}, () => {})
            return result
        }
    }
    return storage
}

function setup({ failStorage = false } = {}) {
    const databases = new Map()
    const namespace = {
        idFromName: id => id,
        get(id) {
            if (!databases.has(id)) databases.set(id, makeStorage())
            return {
                fetch: (url, options) => {
                    if (failStorage) return Promise.resolve(new Response('Storage error', { status: 500 }))
                    return new PlayerProgressObject({ storage: databases.get(id) })
                        .fetch(new Request(url, options))
                }
            }
        }
    }
    function player(id) {
        const room = {}
        registerProgressServer({ getCurrentRoom: () => room, room: { env: { PLAYER_PROGRESS: namespace } } })
        const signal = initial => {
            let value = initial
            const get = () => value
            get.set = next => { value = next }
            return get
        }
        const variables = new Map()
        const dialogue = []
        return {
            id,
            room,
            starter: signal(''),
            getVariable: key => variables.get(key),
            setVariable: (key, value) => { variables.set(key, value) },
            dialogue,
            async showText(message, options) { dialogue.push(message); this.lastTextOptions = options }
        }
    }
    return { player }
}

test('quest stages persist per account in player variables and route dialogue without duplicate rewards', async () => {
    const { player } = setup()
    const first = player('first')
    const second = player('second')
    await onMartClerkAction(first)
    assert.match(first.dialogue[0], /starter Pokémon/)
    assert.equal(getQuestStage(first, oaksDeployment.id), 'not-started')
    assert.equal(await onOakAction(first), false)

    applyProgress(first, await progressStore(first).selectStarter('Bulbasaur'))
    await Promise.all([onMartClerkAction(first), onMartClerkAction(first)])
    assert.equal(getQuestStage(first, oaksDeployment.id), 'collected')
    assert.equal(first.getVariable(questVariableKey(oaksDeployment.id)), 'collected')
    assert.equal(first.dialogue.filter(line => line === "OAK'S DEPLOYMENT PACKAGE").length, 1)
    await onMartClerkAction(first)
    assert.match(first.dialogue.at(-1), /Still carrying/)
    assert.equal(getQuestStage(second, oaksDeployment.id), 'not-started')

    const reconnected = player('first')
    applyProgress(reconnected, await progressStore(reconnected).read())
    assert.equal(reconnected.starter(), 'Bulbasaur')
    assert.equal(getQuestStage(reconnected, oaksDeployment.id), 'collected')
    await Promise.all([onOakAction(first), onOakAction(reconnected)])
    const saved = await progressStore(first).read()
    assert.equal(saved.quests[oaksDeployment.id], 'completed')
    assert.equal(isCodexUnlocked(saved.quests[oaksDeployment.id]), true)
    assert.equal([...first.dialogue, ...reconnected.dialogue].filter(line => line === 'You received the ACDC CODEX!').length, 1)
    assert.equal(await onOakAction(first), false)
    await onMartClerkAction(first)
    assert.match(first.dialogue.at(-1), /pipeline is finally green/)
    assert.equal((await progressStore(second).read()).quests[oaksDeployment.id], 'not-started')
})

test('storage validates quest ids, prerequisites, and only advances once under concurrent connections', async () => {
    const { player } = setup()
    const first = progressStore(player('same'))
    const second = progressStore(player('same'))
    assert.equal((await first.advance(oaksDeployment.id, 'not-started', 'collected')).changed, false)
    await assert.rejects(first.advance(oaksDeployment.id, 'not-started', 'completed'))
    await assert.rejects(first.advance('unknown-quest', 'not-started', 'collected'))
    await first.selectStarter('Charmander')
    const starts = await Promise.all([
        first.advance(oaksDeployment.id, 'not-started', 'collected'),
        second.advance(oaksDeployment.id, 'not-started', 'collected')
    ])
    assert.equal(starts.filter(result => result.changed).length, 1)
    const finishes = await Promise.all([
        first.advance(oaksDeployment.id, 'collected', 'completed'),
        second.advance(oaksDeployment.id, 'collected', 'completed')
    ])
    assert.equal(finishes.filter(result => result.changed).length, 1)
    assert.equal((await second.read()).quests[oaksDeployment.id], 'completed')
})

// Give a fake player in-memory GUIs and return them by id.
function addGuis(player) {
    const guis = new Map()
    player.getGui = id => guis.get(id)
    player.removeGui = id => { guis.delete(id) }
    player.gui = id => {
        const handlers = new Map()
        const gui = {
            data: null,
            on(name, fn) { handlers.set(name, fn) },
            open(data) { this.data = data },
            update(data) { this.data = data },
            emit(name, payload) { return handlers.get(name)?.(payload) }
        }
        guis.set(id, gui)
        return gui
    }
    return guis
}

test('the menu exposes the codex only after completion and falls back cleanly on storage failure', async () => {
    const { player } = setup()
    const challenger = Object.assign(player('menu'), { role: () => '', teamName: () => '' })
    const guis = addGuis(challenger)
    await playerHooks.onInput(challenger, { action: 'escape' })
    assert.equal(guis.get('start-menu').data.codex, false)
    assert.equal(guis.get('start-menu').data.starter, null)
    applyProgress(challenger, await progressStore(challenger).selectStarter('Squirtle'))
    await onMartClerkAction(challenger)
    await onOakAction(challenger)
    await playerHooks.onInput(challenger, { action: 'escape' })
    assert.equal(guis.get('start-menu').data.codex, true)
    assert.equal(guis.get('start-menu').data.starter.name, 'Squirtle')

    const degraded = Object.assign(setup({ failStorage: true }).player('degraded'), { role: () => '', teamName: () => '' })
    const degradedGuis = addGuis(degraded)
    degraded.starter.set('Squirtle')
    degraded.setVariable(questVariableKey(oaksDeployment.id), 'completed')
    await playerHooks.onInput(degraded, { action: 'escape' })
    assert.equal(degradedGuis.get('start-menu').data.codex, true)
    await onMartClerkAction(degraded)
    assert.match(degraded.dialogue.at(-1), /unavailable/)
})

test('existing counter and Oak Tiled events route to the quest', async () => {
    const { player } = setup()
    const challenger = player('routing')
    challenger.playSound = () => {}
    challenger.x = () => 16
    challenger.y = () => 0
    challenger.getDirection = () => 'left'
    applyProgress(challenger, await progressStore(challenger).selectStarter('Squirtle'))
    const event = (map, id) => moduleServer.maps.find(entry => entry.id === map).events.find(entry => entry.id === id).event
    const position = { x: () => 0, y: () => 0 }
    await event('viridian-city-mart', 'MartCounter').onAction.call(position, challenger)
    assert.equal(getQuestStage(challenger, oaksDeployment.id), 'collected')
    await event('oaks-lab', 'LOCALID_OAKS_LAB_PROF_OAK').onAction.call(position, challenger)
    assert.equal(getQuestStage(challenger, oaksDeployment.id), 'completed')
    assert.ok(challenger.dialogue.includes('You received the ACDC CODEX!'))
    await event('oaks-lab', 'LOCALID_OAKS_LAB_PROF_OAK').onAction.call(position, challenger)
    assert.match(challenger.dialogue.at(-1), /Squirtle/)
})

test('progress overlay toggles via progress-overlay action and mutates PLAYER_PROGRESS', async () => {
    const { player } = setup()
    const challenger = player('overlay')
    const guis = addGuis(challenger)

    await playerHooks.onInput(challenger, { action: 'progress-overlay' })
    const gui = guis.get(PROGRESS_OVERLAY_ID)
    assert.ok(gui)
    assert.equal(gui.data.storage, 'durable-object')
    assert.equal(gui.data.starter, '')
    assert.equal(gui.data.quests[0].stage, 'not-started')

    await gui.emit('set-starter', { starter: 'Charmander' })
    assert.equal(challenger.starter(), 'Charmander')
    assert.equal((await progressStore(challenger).read()).starter, 'Charmander')

    await gui.emit('set-quest', { questId: oaksDeployment.id, stage: 'completed' })
    assert.equal(getQuestStage(challenger, oaksDeployment.id), 'completed')
    assert.equal((await progressStore(challenger).read()).quests[oaksDeployment.id], 'completed')

    await gui.emit('reset')
    assert.equal(challenger.starter(), '')
    assert.equal(getQuestStage(challenger, oaksDeployment.id), 'not-started')
    assert.equal((await progressStore(challenger).read()).quests[oaksDeployment.id], 'not-started')

    await toggleProgressOverlay(challenger)
    assert.equal(guis.has(PROGRESS_OVERLAY_ID), false)
})

test('login takes the starter from storage, not from the restored player', async () => {
    const { player } = setup()
    const returning = Object.assign(player('player'), Object.fromEntries(
        ['role', 'teamId', 'teamName', 'teamColor'].map(name => [name, { set() {} }])))
    returning.starter.set('Squirtle')
    await playerHooks.onAuthSuccess(returning, {})
    assert.equal(returning.starter(), '')
    assert.equal((await progressStore(returning).read()).starter, '')
})

test('login position matches the start point in Pallet Town', () => {
    const map = readFileSync(new URL('../src/tiled/pallet-town.tmx', import.meta.url), 'utf8')
    const start = map.match(/<object [^>]*name="start"[^>]*>/)[0]
    const read = axis => Number(start.match(new RegExp(` ${axis}="([^"]+)"`))[1])
    assert.deepEqual(startPosition, { x: read('x'), y: read('y') })
})
