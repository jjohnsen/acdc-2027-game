import type { RpgPlayer, RpgServerEngine } from '@rpgjs/server'
import type { StarterName } from './starters'
import {
    defaultQuestProgress,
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

export type ProgressChange =
    | { action: 'set', starter?: StarterName | '', quests?: Partial<QuestProgress> }
    // Only if the player has no starter yet.
    | { action: 'select-starter', starter: StarterName }
    // Only if the quest is still at `from`, so a second login cannot repeat a reward.
    | { action: 'advance-quest', questId: QuestId, from: QuestStage, to: QuestStage }

// Players know their map, but not the Cloudflare bindings of its room.
const stores = new WeakMap<object, DurableObjectNamespace>()

export function registerProgressServer(server: RpgServerEngine) {
    const room = server.getCurrentRoom()
    const namespace = (server.room as unknown as { env?: { PLAYER_PROGRESS?: DurableObjectNamespace } }).env?.PLAYER_PROGRESS
    if (room && namespace) stores.set(room, namespace)
}

// Read or change the stored progress, then copy the result to the player.
async function request(player: RpgPlayer, change?: ProgressChange) {
    const store = stores.get(player.room as object)
    if (!store) throw new Error('PLAYER_PROGRESS is unavailable')
    const response = await store.get(store.idFromName(player.id)).fetch('https://player-progress.internal/',
        change && { method: 'POST', body: JSON.stringify(change) })
    if (!response.ok) throw new Error('Player progress storage unavailable')
    const progress = await response.json() as PlayerProgress & { changed: boolean }
    player.starter.set(progress.starter)
    for (const questId of Object.keys(quests) as QuestId[]) {
        player.setVariable(questVariableKey(questId), progress.quests[questId])
    }
    return progress
}

export const loadProgress = (player: RpgPlayer) => request(player)

export const setProgress = (player: RpgPlayer, progress: { starter?: StarterName | '', quests?: Partial<QuestProgress> }) =>
    request(player, { action: 'set', ...progress })

export const resetProgress = (player: RpgPlayer) =>
    setProgress(player, { starter: '', quests: defaultQuestProgress() })

export const selectStarter = (player: RpgPlayer, starter: StarterName) =>
    request(player, { action: 'select-starter', starter })

export const advanceQuest = <TId extends QuestId>(
    player: RpgPlayer, questId: TId, from: QuestStage<TId>, to: QuestStage<TId>
) => request(player, { action: 'advance-quest', questId, from, to })

export function getQuestStage<TId extends QuestId>(player: RpgPlayer, questId: TId): QuestStage<TId> {
    return player.getVariable(questVariableKey(questId)) ?? quests[questId].stages[0]
}
