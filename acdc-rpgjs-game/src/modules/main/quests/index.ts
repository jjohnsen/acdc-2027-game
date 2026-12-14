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

export function isQuestId(value: unknown): value is QuestId {
    return typeof value === 'string' && Object.prototype.hasOwnProperty.call(quests, value)
}

export function isValidQuestTransition(questId: QuestId, expected: unknown, next: unknown): boolean {
    const stages = quests[questId].stages as readonly string[]
    const index = typeof expected === 'string' ? stages.indexOf(expected) : -1
    return index >= 0 && index + 1 < stages.length && stages[index + 1] === next
}
