import type { DialogOptions, RpgEvent, RpgPlayer } from '@rpgjs/server'
import { dialogue } from './dialogue'
import { oaksDeployment } from './definition'
import { playConfirm } from '../../event'
import { advanceQuest, getQuestStage } from '../../player-progress'
import { professorOak } from '../../portraits'

const clerk = { speaker: 'Poké Mart Clerk' }

async function showLines(
    player: RpgPlayer,
    lines: readonly string[],
    options?: DialogOptions
) {
    for (const line of lines) await player.showText(line, options)
}

export async function onMartClerkAction(player: RpgPlayer) {
    const stage = getQuestStage(player, oaksDeployment.id)
    if (stage === 'completed') return showLines(player, [dialogue.clerk.completed], clerk)
    if (stage === 'collected') return showLines(player, [dialogue.clerk.collected], clerk)
    if (!player.starter()) return showLines(player, [dialogue.clerk.prerequisite], clerk)

    await showLines(player, dialogue.clerk.initial, clerk)
    try {
        const { changed } = await advanceQuest(player, oaksDeployment.id, 'not-started', 'collected')
        if (changed) await showLines(player, dialogue.clerk.received)
    } catch (error) {
        console.error(`[OAKS DEPLOYMENT] Failed to start the quest for ${player.id}:`, error)
        await showLines(player, [dialogue.clerk.unavailable], clerk)
    }
}

// Returns false when Oak has nothing to say about the quest.
export async function onOakAction(player: RpgPlayer, oak: RpgEvent): Promise<boolean> {
    if (getQuestStage(player, oaksDeployment.id) !== 'collected') return false
    playConfirm(player)
    await showLines(player, dialogue.oak.delivery, { ...professorOak, talkWith: oak })
    try {
        const { changed } = await advanceQuest(player, oaksDeployment.id, 'collected', 'completed')
        if (changed) await showLines(player, dialogue.oak.reward)
    } catch (error) {
        console.error(`[OAKS DEPLOYMENT] Failed to complete the quest for ${player.id}:`, error)
    }
    return true
}
