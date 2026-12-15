import { oaksDeployment } from './oaks-deployment/definition'

export const quests = {
    [oaksDeployment.id]: oaksDeployment
} as const

export type QuestId = keyof typeof quests
export type QuestStage<TId extends QuestId = QuestId> = (typeof quests)[TId]['stages'][number]

export type QuestProgress = {
    [K in QuestId]: QuestStage<K>
}

export function defaultQuestProgress(): QuestProgress {
    return {
        [oaksDeployment.id]: oaksDeployment.stages[0]
    }
}

export function questVariableKey(questId: QuestId) {
    return `quest:${questId}` as const
}
