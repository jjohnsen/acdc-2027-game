import type { RpgPlayer } from '@rpgjs/server'
import { dialogue } from './dialogue'
import { oaksDeployment } from './index'
import { applyProgress, progressStore } from '../../player-progress'

const interacting = new WeakSet<RpgPlayer>()

async function showLines(player: RpgPlayer, lines: readonly string[], speaker?: string) {
    for (const line of lines) await player.showText(line, speaker ? { speaker } : undefined)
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
        applyProgress(player, await store.read())
        const stage = player.oaksDeployment()
        if (stage === oaksDeployment.stages[2]) {
            await player.showText(dialogue.clerk.completed, { speaker: 'Poké Mart Clerk' })
        } else if (stage === oaksDeployment.stages[1]) {
            await player.showText(dialogue.clerk.collected, { speaker: 'Poké Mart Clerk' })
        } else if (stage === oaksDeployment.stages[0]) {
            if (!player.starter()) {
                await player.showText(dialogue.clerk.prerequisite, { speaker: 'Poké Mart Clerk' })
                return
            }
            await showLines(player, dialogue.clerk.initial, 'Poké Mart Clerk')
            if (!player.starter() || player.oaksDeployment() !== oaksDeployment.stages[0]) return
            const result = await store.advance(oaksDeployment.stages[0], oaksDeployment.stages[1])
            applyProgress(player, result)
            if (result.changed) await showLines(player, dialogue.clerk.received)
        }
    } finally {
        interacting.delete(player)
    }
}

export async function onOakAction(player: RpgPlayer): Promise<boolean> {
    if (interacting.has(player)) return true
    interacting.add(player)
    try {
        const store = progressStore(player)
        if (!store) return false
        applyProgress(player, await store.read())
        if (player.oaksDeployment() !== oaksDeployment.stages[1]) return false
        await showLines(player, dialogue.oak.delivery, 'Professor Oak')
        if (player.oaksDeployment() !== oaksDeployment.stages[1]) return true
        const result = await store.advance(oaksDeployment.stages[1], oaksDeployment.stages[2])
        applyProgress(player, result)
        if (result.changed) await showLines(player, dialogue.oak.reward)
        return true
    } finally {
        interacting.delete(player)
    }
}