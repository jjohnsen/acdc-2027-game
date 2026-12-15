import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { tsImport } from 'tsx/esm/api'

test('session management restricts permissions, kicks connections, and deletes only offline target sessions', async () => {
	const { managePlayerSession } = await tsImport('../src/modules/main/sessions.ts', import.meta.url)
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
	const { Server } = await import('@signe/room')
	const { keepReturningSession } = await tsImport('../src/modules/main/sessions.ts', import.meta.url)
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

test('logout clears the account before reloading stale map and player state', async () => {
	const calls = []
	const buttons = []
	const result = await build({
		absWorkingDir: fileURLToPath(new URL('..', import.meta.url)),
		entryPoints: ['src/client.ts'],
		bundle: true,
		write: false,
		format: 'iife',
		plugins: [{
			name: 'client-dependencies',
			setup(builder) {
				builder.onResolve({ filter: /^@rpgjs\/|^\.\/config\// }, args => ({
					path: args.path,
					namespace: 'mock'
				}))
				builder.onLoad({ filter: /.*/, namespace: 'mock' }, args => ({
					contents: args.path === '@rpgjs/account/client'
						? 'export const accountQuery = () => ({}); export const provideAccount = () => []; export const signOut = () => globalThis.recordSignOut();'
						: args.path === '@rpgjs/client'
							? 'export const startGame = () => {}; export const provideMmorpg = () => [];'
							: args.path.startsWith('./config/')
								? 'export default { providers: [] };'
								: ''
				}))
			}
		}]
	})

	runInNewContext(result.outputFiles[0].text, {
		recordSignOut: () => calls.push('signOut'),
		window: { location: { reload: () => calls.push('reload') } },
		document: {
			createElement: () => ({ style: {} }),
			body: { appendChild: button => buttons.push(button) }
		}
	})

	assert.equal(buttons.length, 1)
	assert.equal(buttons[0].textContent, 'Logout')
	assert.deepEqual(calls, [])
	buttons[0].onclick()
	assert.deepEqual(calls, ['signOut', 'reload'])
})

test('authentication updates synchronized account signals without replacing them', async () => {
	const result = await build({
		absWorkingDir: fileURLToPath(new URL('..', import.meta.url)),
		entryPoints: ['src/modules/main/player.ts'],
		bundle: true,
		write: false,
		format: 'cjs',
		plugins: [{
			name: 'server-components',
			setup(builder) {
				builder.onResolve({ filter: /^@rpgjs\/server$/ }, args => ({
					path: args.path,
					namespace: 'mock'
				}))
				builder.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({
					contents: 'export const Components = { text: (text, options) => ({ text, options }) };'
				}))
			}
		}]
	})
	const module = { exports: {} }
	runInNewContext(result.outputFiles[0].text, {
		module,
		exports: module.exports,
		console: { log() {} }
	})
	const hooks = module.exports.player
	const makeSignal = () => {
		let value = ''
		const property = () => value
		property.set = next => { value = next }
		return property
	}

	for (const [id, role, teamId] of [
		['admin', 'organizer', ''],
		['judge', 'judge', ''],
		['lead', 'team-lead', 'pikachu'],
		['player', 'participant', 'pikachu']
	]) {
		const accountSignals = {
			role: makeSignal(),
			teamId: makeSignal(),
			teamName: makeSignal(),
			teamColor: makeSignal()
		}
		let components
		const player = {
			id,
			...accountSignals,
			gui: () => ({ on() {}, open: async () => null }),
			setComponentsTop: value => { components = value }
		}
		hooks.onAuthSuccess(player, {})
		for (const [key, property] of Object.entries(accountSignals)) {
			assert.equal(player[key], property, `${id}: ${key} signal was replaced`)
		}
		assert.equal(player.role(), role)
		assert.equal(player.teamId(), teamId)
		hooks.onJoinMap(player, { id: 'pallet-town' })
		assert.equal(components[1].text, teamId ? '{teamName}' : '{role}')
		assert.equal(components[1].options.fill, player.teamColor() || '#aaddff')
	}
})
