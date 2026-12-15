import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Server } from '@signe/room'
import { keepReturningSession, managePlayerSession } from '../../src/modules/main/sessions.ts'

test('session management restricts permissions, kicks connections, and deletes only offline target sessions', async () => {
    const makeSignal = initial => {
        let value = initial
        const property = () => value
        property.set = next => { value = next }
        return property
    }
    const target = { id: 'judge', isConnected: makeSignal(true) }
    const map = { players: makeSignal({ judge: target, player: { id: 'player', isConnected: makeSignal(false) } }) }
    const closed = []
    const deleted = []
    let connections = [
        { id: 'judge-connection', state: { publicId: 'judge' }, close: (...args) => closed.push(args) },
        { id: 'other-connection', state: { publicId: 'player' }, close: () => assert.fail('Unrelated connection closed') }
    ]
    const runtime = {
        room: {
            getConnections: () => connections,
            storage: { list: async () => new Map([
                ['session:judge-one', { publicId: 'judge' }],
                ['session:judge-two', { publicId: 'judge' }],
                ['session:player-one', { publicId: 'player' }]
            ]) }
        },
        deleteSession: async id => deleted.push(id)
    }
    await assert.rejects(managePlayerSession({ id: 'player' }, map, runtime, 'kick', 'judge'), /Organizer permission/)
    await assert.rejects(managePlayerSession({ id: 'admin' }, map, runtime, 'kick', 'admin'), /own session/)
    await assert.rejects(managePlayerSession({ id: 'admin' }, map, runtime, 'kick', {}), /Invalid player ID/)
    await assert.rejects(managePlayerSession({ id: 'admin' }, map, runtime, 'kick', 'missing'), /no longer/)
    await assert.rejects(managePlayerSession({ id: 'admin' }, map, runtime, 'delete-session', 'judge'), /Kick the player/)
    assert.deepEqual(deleted, [])
    await managePlayerSession({ id: 'admin' }, map, runtime, 'kick', 'judge')
    assert.deepEqual(closed, [[4401, 'Kicked by organizer']])
    assert.deepEqual(deleted, [])
    connections = connections.filter(connection => connection.state.publicId !== 'judge')
    await managePlayerSession({ id: 'admin' }, map, runtime, 'kick', 'judge')
    assert.equal(target.isConnected(), false)
    await managePlayerSession({ id: 'admin' }, map, runtime, 'delete-session', 'judge')
    assert.deepEqual(deleted, ['judge-one', 'judge-two'])
    assert.equal(map.players().judge, undefined)
    assert.equal(map.players().player.id, 'player')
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
