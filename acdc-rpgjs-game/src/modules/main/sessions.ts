import type { RpgMap, RpgPlayer, RpgServerEngine } from '@rpgjs/server'
import { getAccount } from './accounts'

interface SessionConnection {
	id: string
	state?: { publicId?: string }
	close(code: number, reason: string): void
}

export interface SessionRuntime {
	room: {
		getConnections(): Iterable<SessionConnection>
		storage: {
			list<T>(options: { prefix: string }): Promise<Map<string, T>>
		}
	}
	deleteSession(privateId: string): Promise<void>
}

const roomServers = new WeakMap<object, SessionRuntime>()
const deletingPlayers = new WeakMap<SessionRuntime, Set<string>>()

export function registerSessionServer(server: RpgServerEngine, playerId: string) {
	if (deletingPlayers.get(server as unknown as SessionRuntime)?.has(playerId)) {
		throw new Error('Session cleanup in progress; try again')
	}
	const room = server.getCurrentRoom()
	if (room) roomServers.set(room, server as unknown as SessionRuntime)
}

// On login, RPGJS 5.4.2 prepares the session and then cleans up sessions that
// disconnected more than five minutes ago. The prepared session still has its old
// disconnect time, so a returning player loses it and gets a random player ID.
// Mark it as connected before the cleanup runs.
export async function keepReturningSession(server: RpgServerEngine, connection: unknown) {
	const runtime = server as unknown as {
		getPrivateId(connection: unknown): string
		updateSessionConnection(privateId: string, connected: boolean): Promise<void>
	}
	await runtime.updateSessionConnection(runtime.getPrivateId(connection), true)
}

export async function managePlayerSession(
	actor: Pick<RpgPlayer, 'id'>,
	map: Pick<RpgMap, 'players'>,
	runtime: SessionRuntime,
	action: 'kick' | 'delete-session',
	targetId: unknown
) {
	if (getAccount(actor.id)?.role !== 'organizer') {
		throw new Error('Organizer permission required')
	}
	if (typeof targetId !== 'string' || !targetId || targetId.length > 200) {
		throw new Error('Invalid player ID')
	}
	if (targetId === actor.id) throw new Error('You cannot manage your own session')
	if (action !== 'kick' && action !== 'delete-session') throw new Error('Invalid session action')

	const target = map.players()[targetId]
	if (!target) throw new Error('Player is no longer in this map')
	const connections = () => Array.from(runtime.room.getConnections())
		.filter(connection => connection.state?.publicId === targetId)

	if (action === 'kick') {
		const active = connections()
		if (!active.length) {
			target.isConnected.set(false)
			return 'No active connection; player marked offline'
		}
		for (const connection of active) connection.close(4401, 'Kicked by organizer')
		return 'Player kicked'
	}

	if (connections().length || target.isConnected()) {
		throw new Error('Kick the player before deleting their sessions')
	}
	const deleting = deletingPlayers.get(runtime) ?? new Set<string>()
	if (deleting.has(targetId)) throw new Error('Session cleanup is already in progress')
	deletingPlayers.set(runtime, deleting)
	deleting.add(targetId)
	try {
		const sessions = await runtime.room.storage.list<{ publicId?: string }>({ prefix: 'session:' })
		if (connections().length || target.isConnected()) throw new Error('Player reconnected; try again')
		for (const [key, session] of sessions) {
			if (session.publicId === targetId) await runtime.deleteSession(key.slice('session:'.length))
		}
		if (connections().length || target.isConnected()) throw new Error('Player reconnected; map entry kept')
		const players = map.players()
		if (players[targetId] === target) {
			delete players[targetId]
			map.players.set(players)
		}
		return 'Retained sessions deleted'
	}
	finally {
		deleting.delete(targetId)
	}
}

export function configureSessionManagement(player: RpgPlayer, map: RpgMap) {
	if (getAccount(player.id)?.role !== 'organizer') return
	const gui = player.gui('organizer-hud')
	for (const action of ['kick', 'delete-session'] as const) {
		gui.on(action, async (payload: unknown) => {
			const request = payload && typeof payload === 'object'
				? payload as { targetId?: unknown; requestId?: unknown }
				: {}
			const requestId = typeof request.requestId === 'string' ? request.requestId.slice(0, 100) : ''
			try {
				const runtime = roomServers.get(map)
				if (!runtime) throw new Error('Session management is unavailable in this room')
				const message = await managePlayerSession(player, map, runtime, action, request.targetId)
				gui.update({ requestId, message, error: false })
			}
			catch (error) {
				gui.update({ requestId, message: error instanceof Error ? error.message : 'Session action failed', error: true })
			}
		})
	}
	void gui.open()
}
