import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tsImport } from 'tsx/esm/api'

const { PlayerProgressObject, registerProgressServer, progressStore, applyProgress,
    onMartClerkAction, onOakAction, isCodexUnlocked, playerHooks, moduleServer } = await tsImport('./oaks-deployment-fixture.ts', import.meta.url)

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

function setup() {
    const databases = new Map()
    const namespace = {
        idFromName: id => id,
        get(id) {
            if (!databases.has(id)) databases.set(id, makeStorage())
            return {
                fetch: (url, options) => new PlayerProgressObject({ storage: databases.get(id) })
                    .fetch(new Request(url, options))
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
        const dialogue = []
        return { id, room, starter: signal(''), oaksDeployment: signal('not-started'), dialogue,
            async showText(message) { dialogue.push(message) } }
    }
    return { player }
}

test('quest stages persist per account and route dialogue without duplicate rewards', async () => {
    const { player } = setup()
    const first = player('first')
    const second = player('second')
    await onMartClerkAction(first)
    assert.match(first.dialogue[0], /starter Pokémon/)
    assert.equal(first.oaksDeployment(), 'not-started')
    assert.equal(await onOakAction(first), false)

    applyProgress(first, await progressStore(first).selectStarter('Bulbasaur'))
    await Promise.all([onMartClerkAction(first), onMartClerkAction(first)])
    assert.equal(first.oaksDeployment(), 'collected')
    assert.equal(first.dialogue.filter(line => line === "OAK'S DEPLOYMENT PACKAGE").length, 1)
    await onMartClerkAction(first)
    assert.match(first.dialogue.at(-1), /Still carrying/)
    assert.equal(second.oaksDeployment(), 'not-started')

    const reconnected = player('first')
    applyProgress(reconnected, await progressStore(reconnected).read())
    assert.equal(reconnected.starter(), 'Bulbasaur')
    assert.equal(reconnected.oaksDeployment(), 'collected')
    await Promise.all([onOakAction(first), onOakAction(reconnected)])
    const saved = await progressStore(first).read()
    assert.equal(saved.oaksDeployment, 'completed')
    assert.equal(isCodexUnlocked(saved.oaksDeployment), true)
    assert.equal([...first.dialogue, ...reconnected.dialogue].filter(line => line === 'You received the ACDC CODEX!').length, 1)
    assert.equal(await onOakAction(first), false)
    await onMartClerkAction(first)
    assert.match(first.dialogue.at(-1), /pipeline is finally green/)
    assert.equal((await progressStore(second).read()).oaksDeployment, 'not-started')
})

test('storage validates prerequisites and only advances once under concurrent connections', async () => {
    const { player } = setup()
    const first = progressStore(player('same'))
    const second = progressStore(player('same'))
    assert.equal((await first.advance('not-started', 'collected')).changed, false)
    await assert.rejects(first.advance('not-started', 'completed'))
    await first.selectStarter('Charmander')
    const starts = await Promise.all([
        first.advance('not-started', 'collected'), second.advance('not-started', 'collected')
    ])
    assert.equal(starts.filter(result => result.changed).length, 1)
    const finishes = await Promise.all([
        first.advance('collected', 'completed'), second.advance('collected', 'completed')
    ])
    assert.equal(finishes.filter(result => result.changed).length, 1)
    assert.equal((await second.read()).oaksDeployment, 'completed')
})

test('the menu exposes the codex only after completion', async () => {
    const { player } = setup()
    const challenger = player('menu')
    challenger.callMainMenu = options => { challenger.menu = options }
    await playerHooks.onInput(challenger, { action: 'escape' })
    assert.deepEqual(challenger.menu.entries, [])
    applyProgress(challenger, await progressStore(challenger).selectStarter('Squirtle'))
    await onMartClerkAction(challenger)
    await onOakAction(challenger)
    await playerHooks.onInput(challenger, { action: 'escape' })
    assert.equal(challenger.menu.entries[0].id, 'acdc-codex')
    assert.equal(challenger.menu.entries[0].panel.list[0].title, 'Squirtle')
})

test('existing counter and Oak Tiled events route to the quest', async () => {
    const { player } = setup()
    const challenger = player('routing')
    challenger.cloudTrial = () => ''
    challenger.playSound = () => {}
    challenger.x = () => 16
    challenger.y = () => 0
    challenger.getDirection = () => 'left'
    applyProgress(challenger, await progressStore(challenger).selectStarter('Squirtle'))
    const event = (map, id) => moduleServer.maps.find(entry => entry.id === map).events.find(entry => entry.id === id).event
    const position = { x: () => 0, y: () => 0 }
    await event('viridian-city-mart', 'MartCounter').onAction.call(position, challenger)
    assert.equal(challenger.oaksDeployment(), 'collected')
    await event('oaks-lab', 'LOCALID_OAKS_LAB_PROF_OAK').onAction.call(position, challenger)
    assert.equal(challenger.oaksDeployment(), 'completed')
    assert.ok(challenger.dialogue.includes('You received the ACDC CODEX!'))
    await event('oaks-lab', 'LOCALID_OAKS_LAB_PROF_OAK').onAction.call(position, challenger)
    assert.match(challenger.dialogue.at(-1), /Squirtle/)
})