import type { RpgPlayer } from '@rpgjs/server'
import { starters, type StarterName } from './starters'
import { defaultQuestProgress, quests, type QuestId, type QuestStage } from './quests'
import { loadProgress, resetProgress, setProgress, type PlayerProgress } from './player-progress'

const OVERLAY_ID = 'progress-overlay'

export async function toggleProgressOverlay(player: RpgPlayer) {
    if (player.getGui(OVERLAY_ID)) {
        player.removeGui(OVERLAY_ID)
        return
    }
    const gui = player.gui(OVERLAY_ID)
    let progress: PlayerProgress = { starter: '', quests: defaultQuestProgress() }

    // Wait for a storage request. Returns what the overlay should show.
    async function result(request: Promise<PlayerProgress>, message = '') {
        let error = false
        try {
            const { starter, quests } = await request
            progress = { starter, quests }
        } catch (reason) {
            error = true
            message = String(reason)
        }
        return {
            playerId: player.id,
            starters: starters.map(starter => starter.name),
            quests: (Object.keys(quests) as QuestId[]).map(id => ({
                id,
                title: quests[id].title,
                stages: quests[id].stages,
                stage: progress.quests[id]
            })),
            progress,
            message,
            error
        }
    }

    gui.on('close', () => player.removeGui(OVERLAY_ID))
    gui.on('refresh', async () => gui.update(await result(loadProgress(player), 'Refreshed')))
    gui.on('reset', async () => gui.update(await result(resetProgress(player), 'Progress reset')))
    gui.on('set-starter', async ({ starter }: { starter: StarterName | '' }) =>
        gui.update(await result(setProgress(player, { starter }), `Starter set to ${starter || 'none'}`)))
    gui.on('set-quest', async ({ questId, stage }: { questId: QuestId, stage: QuestStage }) =>
        gui.update(await result(setProgress(player, { quests: { [questId]: stage } }), `${questId} → ${stage}`)))

    void gui.open(await result(loadProgress(player)))
}
