import type { RpgPlayer, RpgServerEngine } from '@rpgjs/server'
import type { StarterName } from './starters'
import {
    quests,
    questVariableKey,
    type QuestId,
    type QuestProgress,
    type QuestStage
} from './quests'

export interface PlayerProgress {
    starter: StarterName | ''
    quests: QuestProgress
}

export interface PlayerProgressStore {
    read(): Promise<PlayerProgress>
    selectStarter(starter: StarterName): Promise<PlayerProgress>
    advance<TId extends QuestId>(
        questId: TId,
        expected: QuestStage<TId>,
        next: QuestStage<TId>
    ): Promise<PlayerProgress & { changed: boolean }>
    set(patch: { starter?: StarterName | '', quests?: Partial<QuestProgress> }): Promise<PlayerProgress>
    reset(): Promise<PlayerProgress>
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
        advance: (questId, expected, next) => request({ action: 'advance', questId, expected, next }),
        set: patch => request({ action: 'set', ...patch }),
        reset: () => request({ action: 'reset' })
    }
}

export function getQuestStage<TId extends QuestId>(player: RpgPlayer, questId: TId): QuestStage<TId> {
    const value = player.getVariable?.<string>(questVariableKey(questId))
    const stages = quests[questId].stages as readonly string[]
    return (value && stages.includes(value) ? value : stages[0]) as QuestStage<TId>
}

export function applyProgress(player: RpgPlayer, progress: PlayerProgress) {
    player.starter.set(progress.starter)
    for (const questId of Object.keys(quests) as QuestId[]) {
        const stage = progress.quests[questId] ?? quests[questId].stages[0]
        if (player.getVariable(questVariableKey(questId)) !== stage) {
            player.setVariable(questVariableKey(questId), stage)
        }
    }
}