import type { RpgPlayer } from '@rpgjs/server'
import { getAccount } from './accounts'
import { starters } from './starters'
import { isCodexUnlocked, oaksDeployment } from './quests/oaks-deployment'
import { getQuestStage } from './player-progress'

export const START_MENU_ID = 'start-menu'

export function openStartMenu(player: RpgPlayer) {
    // A stale server-side GUI from a dropped client would otherwise block reopening.
    if (player.getGui(START_MENU_ID)) player.removeGui(START_MENU_ID)
    const gui = player.gui(START_MENU_ID)
    gui.on('close', () => player.removeGui(START_MENU_ID))

    const starter = starters.find(entry => entry.name === player.starter())
    void gui.open({
        name: getAccount(player.id)?.name ?? 'TRAINER',
        role: player.role(),
        team: player.teamName(),
        starter: starter ? { name: starter.name, type: starter.type, description: starter.description } : null,
        codex: isCodexUnlocked(getQuestStage(player, oaksDeployment.id))
    }, { blockPlayerInput: true })
}
