import type { RpgMap, RpgPlayer } from '@rpgjs/server'

// Organizers see who is on their map and can kick players.
export function openOrganizerHud(player: RpgPlayer, map: RpgMap) {
    if (player.role() !== 'organizer') return
    const gui = player.gui('organizer-hud')
    gui.on('kick', ({ targetId }: { targetId: string }) => {
        const target = map.players()[targetId]
        if (!target || targetId === player.id) return
        target.conn?.close(4401, 'Kicked by organizer')
        // Also clears a player whose connection was already gone.
        target.isConnected.set(false)
        gui.update({ message: `${target.name} was kicked` })
    })
    void gui.open()
}
