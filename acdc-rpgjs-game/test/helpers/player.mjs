// Fakes for the parts of RPGJS and Cloudflare that the game code uses.
import { PlayerProgressObject } from '../../src/entries/player-progress.ts'
import { registerProgressServer } from '../../src/modules/main/player-progress.ts'

export function signal(value = '') {
    const read = () => value
    read.set = next => { value = next }
    return read
}

function progressObject() {
    let value
    let queue = Promise.resolve()
    const storage = {
        get: async () => structuredClone(value),
        put: async (_key, next) => { value = structuredClone(next) },
        transaction: run => run(storage)
    }
    const object = new PlayerProgressObject({ storage })
    return {
        // Cloudflare holds back other requests while one uses storage.
        fetch(url, options) {
            const response = queue.then(() => object.fetch(new Request(url, options)))
            queue = response.catch(() => {})
            return response
        }
    }
}

// Players created by the same world share its storage. The same ID twice is
// the same account logged in again.
export function createWorld({ failStorage = false } = {}) {
    const objects = new Map()
    const namespace = {
        idFromName: id => id,
        get(id) {
            if (failStorage) return { fetch: async () => new Response('Storage error', { status: 500 }) }
            if (!objects.has(id)) objects.set(id, progressObject())
            return objects.get(id)
        }
    }
    return {
        player(id = 'player', { answer } = {}) {
            const room = {}
            registerProgressServer({ getCurrentRoom: () => room, room: { env: { PLAYER_PROGRESS: namespace } } })
            return fakePlayer(id, room, answer)
        }
    }
}

// `answer` is the value this player picks in every choice.
function fakePlayer(id, room, answer) {
    const variables = new Map()
    const guis = new Map()
    let graphic = 'hero'
    return {
        id, room, answer, guis,
        dialogue: [],
        starter: signal(), role: signal(), teamId: signal(), teamName: signal(), teamColor: signal(),
        getVariable: key => variables.get(key),
        setVariable: (key, value) => { variables.set(key, value) },
        graphics: () => [graphic],
        setGraphic: value => { graphic = value },
        setComponentsTop(components) { this.components = components },
        playSound() {},
        async showText(text, options) { this.dialogue.push({ text, ...options }) },
        async showChoices(text, choices) {
            this.dialogue.push({ text, choices })
            return choices.find(choice => choice.value === this.answer) ?? null
        },
        texts() { return this.dialogue.map(entry => entry.text) },
        getGui: name => guis.get(name),
        removeGui: name => { guis.delete(name) },
        gui(name) {
            const handlers = new Map()
            const gui = {
                on: (event, handler) => { handlers.set(event, handler) },
                emit: (event, payload) => handlers.get(event)?.(payload),
                async open(data) { this.data = data },
                update(data) { this.data = data }
            }
            guis.set(name, gui)
            return gui
        }
    }
}

// Stand one tile from an event, look at it and press the action key.
export async function act(player, { x = 0, y = 0, event }, direction = 'left') {
    player.x = () => x + (direction === 'left' ? 16 : -16)
    player.y = () => y
    player.getDirection = () => direction
    const npc = { x: () => x, y: () => y }
    await event.onAction.call(npc, player)
    return npc
}
