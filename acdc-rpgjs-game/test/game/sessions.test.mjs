import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Server } from '@signe/room'
import { openOrganizerHud } from '../../src/modules/main/organizer.ts'
import moduleServer, { keepReturningSession } from '../../src/modules/main/server.ts'
import { createWorld, signal } from '../helpers/player.mjs'

test('only organizers can kick, and only other players', () => {
    const world = createWorld()
    const closed = []
    const join = (id, role) => {
        const player = Object.assign(world.player(id), {
            name: id, isConnected: signal(true), conn: { close: (...args) => closed.push([id, ...args]) }
        })
        player.role.set(role)
        return player
    }
    const admin = join('admin', 'organizer')
    const judge = join('judge', 'judge')
    const map = { players: () => ({ admin, judge }) }

    openOrganizerHud(judge, map)
    assert.equal(judge.guis.size, 0)
    openOrganizerHud(admin, map)
    const hud = admin.guis.get('organizer-hud')
    for (const targetId of ['admin', 'missing']) hud.emit('kick', { targetId })
    assert.deepEqual(closed, [])
    hud.emit('kick', { targetId: 'judge' })
    assert.deepEqual(closed, [['judge', 4401, 'Kicked by organizer']])
    assert.equal(judge.isConnected(), false)
    assert.equal(hud.data.message, 'judge was kicked')
})

test('session cleanup keeps a player who returns after the session expired', async () => {
    const stored = new Map()
    const storage = {
        get: async key => structuredClone(stored.get(key)),
        put: async (key, value) => { stored.set(key, structuredClone(value)) },
        delete: async key => stored.delete(key),
        list: async ({ prefix = '' } = {}) => new Map([...stored].filter(([key]) => key.startsWith(prefix)))
    }
    const server = new Server({ id: 'lobby-1', storage, getConnections: () => [] })
    server.getSubRoom = async () => ({})
    const session = () => ({ publicId: 'player', connected: false, disconnectedAt: Date.now() - 60 * 60 * 1000 })
    stored.set('session:returning', session())
    stored.set('session:gone', session())

    await keepReturningSession(server, { id: 'returning' })
    await server.garbageCollector({ sessionExpiryTime: 5 * 60 * 1000 })
    assert.equal(stored.get('session:returning')?.publicId, 'player')
    assert.equal(stored.has('session:gone'), false)
})

test('a new login detaches the old connection of the same player', async () => {
    const connection = (id, publicId) => ({
        id, state: { publicId }, setState(state) { this.state = state }, close(code) { this.closed = code }
    })
    const old = connection('old', 'player')
    const other = connection('other', 'judge')
    const server = {
        room: { getConnections: () => [old, other] },
        getCurrentRoom: () => ({}), getCurrentRoomId: () => 'map-oaks-lab',
        getPrivateId: () => 'new', updateSessionConnection: async () => {}
    }
    await moduleServer.engine.auth(server, { conn: { id: 'new' }, handshake: { query: { token: 'player' } } })
    assert.deepEqual([old.state.publicId, old.closed], [undefined, 4401])
    assert.deepEqual([other.state.publicId, other.closed], ['judge', undefined])
})
