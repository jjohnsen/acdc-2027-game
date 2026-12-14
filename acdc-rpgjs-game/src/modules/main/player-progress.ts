import type { RpgPlayer, RpgServerEngine } from '@rpgjs/server'
import type { StarterName } from './starters'
import type { OaksDeploymentStage } from './quests/oaks-deployment'

export interface PlayerProgress {
    starter: StarterName | ''
    oaksDeployment: OaksDeploymentStage
}

export interface PlayerProgressStore {
    read(): Promise<PlayerProgress>
    selectStarter(starter: StarterName): Promise<PlayerProgress>
    advance(expected: OaksDeploymentStage, next: OaksDeploymentStage): Promise<PlayerProgress & { changed: boolean }>
}

const stores = new WeakMap<object, DurableObjectNamespace>()

export function registerProgressServer(server: RpgServerEngine) {
    const room = server.getCurrentRoom()
    const namespace = (server.room as unknown as { env?: { PLAYER_PROGRESS?: DurableObjectNamespace } }).env?.PLAYER_PROGRESS
    if (room && namespace) stores.set(room, namespace)
}

export function progressStore(player: RpgPlayer): PlayerProgressStore | undefined {
    const namespace = stores.get(player.room as object)
    if (!namespace) return undefined
    const stub = namespace.get(namespace.idFromName(player.id))
    async function request(body?: object) {
        const response = await stub.fetch('https://player-progress.internal/', body
            ? { method: 'POST', body: JSON.stringify(body) }
            : undefined)
        if (!response.ok) throw new Error('Player progress storage unavailable')
        return response.json() as Promise<PlayerProgress & { changed: boolean }>
    }
    return {
        read: () => request(),
        selectStarter: starter => request({ action: 'starter', starter }),
        advance: (expected, next) => request({ action: 'advance', expected, next })
    }
}

export function applyProgress(player: RpgPlayer, progress: PlayerProgress) {
    player.starter.set(progress.starter)
    player.oaksDeployment.set(progress.oaksDeployment)
}