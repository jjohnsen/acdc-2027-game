import type { RpgEvent, RpgPlayer } from '@rpgjs/server'
import { dialogue } from './dialogue'
import { oaksDeployment } from './definition'
import { applyProgress, getQuestStage, progressStore } from '../../player-progress'

const interacting = new WeakSet<RpgPlayer>()

async function showLines(
    player: RpgPlayer,
    lines: readonly string[],
    options?: { speaker?: string, talkWith?: RpgEvent }
) {
    for (const line of lines) await player.showText(line, options)
}

export async function onMartClerkAction(player: RpgPlayer) {
    if (interacting.has(player)) return
    interacting.add(player)
    try {
        const store = progressStore(player)
        if (!store) {
            await player.showText(dialogue.clerk.unavailable, { speaker: 'Poké Mart Clerk' })
            return
        }
        try {
            applyProgress(player, await store.read())
        } catch (error) {
            console.error(`[OAKS DEPLOYMENT] Failed to read progress for ${player.id}:`, error)
            await player.showText(dialogue.clerk.unavailable, { speaker: 'Poké Mart Clerk' })
            return
        }
        const stage = getQuestStage(player, oaksDeployment.id)
        if (stage === oaksDeployment.stages[2]) {
            await player.showText(dialogue.clerk.completed, { speaker: 'Poké Mart Clerk' })
        } else if (stage === oaksDeployment.stages[1]) {
            await player.showText(dialogue.clerk.collected, { speaker: 'Poké Mart Clerk' })
        } else if (stage === oaksDeployment.stages[0]) {
            if (!player.starter()) {
                await player.showText(dialogue.clerk.prerequisite, { speaker: 'Poké Mart Clerk' })
                return
            }
            await showLines(player, dialogue.clerk.initial, { speaker: 'Poké Mart Clerk' })
            if (!player.starter() || getQuestStage(player, oaksDeployment.id) !== oaksDeployment.stages[0]) return
            try {
                const result = await store.advance(oaksDeployment.id, oaksDeployment.stages[0], oaksDeployment.stages[1])
                applyProgress(player, result)
                if (result.changed) await showLines(player, dialogue.clerk.received)
            } catch (error) {
                console.error(`[OAKS DEPLOYMENT] Failed to advance progress for ${player.id}:`, error)
                await player.showText(dialogue.clerk.unavailable, { speaker: 'Poké Mart Clerk' })
            }
        }
    } finally {
        interacting.delete(player)
    }
}

export async function onOakAction(player: RpgPlayer, talkWith?: RpgEvent): Promise<boolean> {
    if (interacting.has(player)) return true
    interacting.add(player)
    try {
        const store = progressStore(player)
        if (!store) return false
        try {
            applyProgress(player, await store.read())
        } catch (error) {
            console.error(`[OAKS DEPLOYMENT] Failed to read progress for ${player.id}:`, error)
            return false
        }
        if (getQuestStage(player, oaksDeployment.id) !== oaksDeployment.stages[1]) return false
        player.playSound?.('rpgjs-ui-confirm', { volume: 0.35 })
        await showLines(player, dialogue.oak.delivery, talkWith
            ? { speaker: 'Professor Oak', talkWith }
            : { speaker: 'Professor Oak' })
        if (getQuestStage(player, oaksDeployment.id) !== oaksDeployment.stages[1]) return true
        try {
            const result = await store.advance(oaksDeployment.id, oaksDeployment.stages[1], oaksDeployment.stages[2])
            applyProgress(player, result)
            if (result.changed) await showLines(player, dialogue.oak.reward)
        } catch (error) {
            console.error(`[OAKS DEPLOYMENT] Failed to complete quest for ${player.id}:`, error)
        }
        return true
    } finally {
        interacting.delete(player)
    }
}