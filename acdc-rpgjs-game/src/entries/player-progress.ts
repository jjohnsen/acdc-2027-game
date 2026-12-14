import { starters } from '../modules/main/starters'
import {
    defaultQuestProgress,
    isQuestId,
    isValidQuestTransition,
    quests,
    type QuestStage
} from '../modules/main/quests'
import type { PlayerProgress } from '../modules/main/player-progress'

function normalizeProgress(stored?: Partial<PlayerProgress>): PlayerProgress {
    return {
        starter: stored?.starter ?? '',
        quests: {
            ...defaultQuestProgress(),
            ...stored?.quests
        }
    }
}

export class PlayerProgressObject {
    constructor(private readonly state: DurableObjectState) {}

    async fetch(request: Request) {
        if (request.method === 'GET') {
            return Response.json(normalizeProgress(await this.state.storage.get<PlayerProgress>('progress')))
        }
        if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
        const input = await request.json() as {
            action?: string
            starter?: string
            questId?: string
            expected?: string
            next?: string
            quests?: Record<string, unknown>
        }
        if (input.action === 'starter' && starters.some(starter => starter.name === input.starter)) {
            return Response.json(await this.state.storage.transaction(async storage => {
                const progress = normalizeProgress(await storage.get<PlayerProgress>('progress'))
                if (!progress.starter) {
                    progress.starter = input.starter as PlayerProgress['starter']
                    await storage.put('progress', progress)
                }
                return progress
            }))
        }
        if (input.action === 'reset') {
            return Response.json(await this.state.storage.transaction(async storage => {
                const progress = normalizeProgress()
                await storage.put('progress', progress)
                return progress
            }))
        }
        if (input.action === 'set') {
            const hasStarter = input.starter !== undefined
            const validStarter = !hasStarter || input.starter === '' || starters.some(starter => starter.name === input.starter)
            const questEntries = input.quests ? Object.entries(input.quests) : []
            const validQuests = (input.quests === undefined || (typeof input.quests === 'object' && input.quests !== null && !Array.isArray(input.quests))) &&
                questEntries.every(([questId, stage]) =>
                    isQuestId(questId) &&
                    typeof stage === 'string' &&
                    (quests[questId].stages as readonly string[]).includes(stage)
                )
            if (validStarter && validQuests && (hasStarter || questEntries.length > 0)) {
                return Response.json(await this.state.storage.transaction(async storage => {
                    const progress = normalizeProgress(await storage.get<PlayerProgress>('progress'))
                    if (hasStarter) {
                        progress.starter = input.starter as PlayerProgress['starter']
                    }
                    for (const [questId, stage] of questEntries) {
                        if (isQuestId(questId)) {
                            progress.quests[questId] = stage as QuestStage<typeof questId>
                        }
                    }
                    await storage.put('progress', progress)
                    return progress
                }))
            }
        }
        if (
            input.action === 'advance' &&
            isQuestId(input.questId) &&
            isValidQuestTransition(input.questId, input.expected, input.next)
        ) {
            const questId = input.questId
            const quest = quests[questId]
            return Response.json(await this.state.storage.transaction(async storage => {
                const progress = normalizeProgress(await storage.get<PlayerProgress>('progress'))
                const prerequisiteMet = quest.prerequisite === 'starter-selected' ? !!progress.starter : true
                const changed = prerequisiteMet && progress.quests[questId] === input.expected
                if (changed) {
                    progress.quests[questId] = input.next as QuestStage<typeof questId>
                    await storage.put('progress', progress)
                }
                return { ...progress, changed }
            }))
        }
        return new Response('Invalid progress transition', { status: 400 })
    }
}