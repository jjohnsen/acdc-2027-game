import type { RpgPlayer } from '@rpgjs/server'
import { starters, type StarterName } from './starters'
import {
    defaultQuestProgress,
    isQuestId,
    quests,
    type QuestId,
    type QuestProgress,
    type QuestStage
} from './quests'
import {
    applyProgress,
    getQuestStage,
    progressStore,
    type PlayerProgress
} from './player-progress'

export const PROGRESS_OVERLAY_ID = 'progress-overlay'

export interface ProgressOverlayQuest {
    id: QuestId
    title: string
    stage: string
    stages: readonly string[]
}

export interface ProgressOverlayData {
    playerId: string
    storage: 'durable-object' | 'local'
    starter: StarterName | ''
    starters: readonly StarterName[]
    quests: ProgressOverlayQuest[]
    progress: PlayerProgress
    message: string
    error: boolean
}

function readLocalProgress(player: RpgPlayer): PlayerProgress {
    const questProgress = defaultQuestProgress()
    for (const questId of Object.keys(quests) as QuestId[]) {
        questProgress[questId] = getQuestStage(player, questId)
    }
    return {
        starter: player.starter(),
        quests: questProgress
    }
}

function buildOverlayData(
    player: RpgPlayer,
    progress: PlayerProgress,
    storage: 'durable-object' | 'local',
    message = '',
    error = false
): ProgressOverlayData {
    return {
        playerId: player.id,
        storage,
        starter: progress.starter,
        starters: starters.map(entry => entry.name),
        quests: (Object.keys(quests) as QuestId[]).map(questId => ({
            id: questId,
            title: quests[questId].title,
            stage: progress.quests[questId] ?? quests[questId].stages[0],
            stages: [...quests[questId].stages]
        })),
        progress,
        message,
        error
    }
}

async function loadOverlayData(player: RpgPlayer, message = ''): Promise<ProgressOverlayData> {
    const store = progressStore(player)
    if (!store) {
        return buildOverlayData(player, readLocalProgress(player), 'local', message)
    }
    try {
        const progress = await store.read()
        applyProgress(player, progress)
        return buildOverlayData(player, progress, 'durable-object', message)
    } catch (error) {
        const reason = error instanceof Error ? error.message : 'Failed to read PLAYER_PROGRESS'
        return buildOverlayData(player, readLocalProgress(player), 'durable-object', reason, true)
    }
}

export async function toggleProgressOverlay(player: RpgPlayer) {
    if (player.getGui(PROGRESS_OVERLAY_ID)) {
        player.removeGui(PROGRESS_OVERLAY_ID)
        return
    }

    const gui = player.gui(PROGRESS_OVERLAY_ID)

    gui.on('close', () => {
        player.removeGui(PROGRESS_OVERLAY_ID)
    })

    gui.on('refresh', async () => {
        gui.update(await loadOverlayData(player, 'Refreshed'))
    })

    gui.on('set-starter', async (payload: unknown) => {
        const value = payload && typeof payload === 'object' ? (payload as { starter?: unknown }).starter : undefined
        if (value !== '' && !starters.some(entry => entry.name === value)) {
            gui.update(await loadOverlayData(player, 'Invalid starter'))
            return
        }
        const starter = value as StarterName | ''
        const store = progressStore(player)
        if (!store) {
            player.starter.set(starter)
            gui.update(buildOverlayData(player, readLocalProgress(player), 'local', `Starter set to ${starter || 'none'}`))
            return
        }
        try {
            const progress = await store.set({ starter })
            applyProgress(player, progress)
            gui.update(buildOverlayData(player, progress, 'durable-object', `Starter set to ${starter || 'none'}`))
        } catch (error) {
            const reason = error instanceof Error ? error.message : 'Failed to update starter'
            gui.update(buildOverlayData(player, readLocalProgress(player), 'durable-object', reason, true))
        }
    })

    gui.on('set-quest', async (payload: unknown) => {
        const request = payload && typeof payload === 'object'
            ? payload as { questId?: unknown, stage?: unknown }
            : {}
        if (
            !isQuestId(request.questId) ||
            typeof request.stage !== 'string' ||
            !(quests[request.questId].stages as readonly string[]).includes(request.stage)
        ) {
            gui.update(await loadOverlayData(player, 'Invalid quest stage'))
            return
        }
        const questId = request.questId
        const stage = request.stage as QuestStage<typeof questId>
        const store = progressStore(player)
        if (!store) {
            const progress = readLocalProgress(player)
            progress.quests[questId] = stage
            applyProgress(player, progress)
            gui.update(buildOverlayData(player, progress, 'local', `${questId} → ${stage}`))
            return
        }
        try {
            const patch: Partial<QuestProgress> = { [questId]: stage }
            const progress = await store.set({ quests: patch })
            applyProgress(player, progress)
            gui.update(buildOverlayData(player, progress, 'durable-object', `${questId} → ${stage}`))
        } catch (error) {
            const reason = error instanceof Error ? error.message : 'Failed to update quest stage'
            gui.update(buildOverlayData(player, readLocalProgress(player), 'durable-object', reason, true))
        }
    })

    gui.on('reset', async () => {
        const store = progressStore(player)
        if (!store) {
            const progress: PlayerProgress = { starter: '', quests: defaultQuestProgress() }
            applyProgress(player, progress)
            gui.update(buildOverlayData(player, progress, 'local', 'Progress reset'))
            return
        }
        try {
            const progress = await store.reset()
            applyProgress(player, progress)
            gui.update(buildOverlayData(player, progress, 'durable-object', 'Progress reset'))
        } catch (error) {
            const reason = error instanceof Error ? error.message : 'Failed to reset progress'
            gui.update(buildOverlayData(player, readLocalProgress(player), 'durable-object', reason, true))
        }
    })

    const initial = await loadOverlayData(player)
    void gui.open(initial)
}
