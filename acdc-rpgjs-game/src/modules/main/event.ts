import { Move, type EventDefinition, type RpgEvent, type RpgPlayer } from '@rpgjs/server'
import { talkingFace } from './portraits'

// One line, a random line from a list, or a line that depends on the player.
type NpcText = string | string[] | ((player: RpgPlayer) => string)
type FieldAction = string | ((player: RpgPlayer) => Promise<void>)

const hitbox = { width: 12, height: 12 }

export function playConfirm(player: RpgPlayer) {
    player.playSound('rpgjs-ui-confirm', { volume: 0.35 })
}

function talk(graphic: string, speaker: string, text: NpcText): EventDefinition['onAction'] {
    return async function (this: RpgEvent, player) {
        const line = typeof text === 'function' ? text(player)
            : Array.isArray(text) ? text[Math.floor(Math.random() * text.length)]
            : text
        playConfirm(player)
        await player.showText(line, { speaker, talkWith: this, face: talkingFace(graphic) })
    }
}

export function TiledNpc(name: string, graphic: string, speaker: string, text: NpcText) {
    const event: EventDefinition = {
        name,
        onInit() {
            this.setGraphic(graphic)
        },
        onAction: talk(graphic, speaker, text)
    }
    return { id: name, event, hitbox }
}

export function WalkingNpc(name: string, graphic: string, speaker: string, text: NpcText, axis: 'x' | 'y') {
    const npc = TiledNpc(name, graphic, speaker, text)
    npc.event.onInit = function () {
        this.setGraphic(graphic)
        this.speed = 1
        this.frequency = 1500
        const home = this[axis]()
        // Return to the marker even if a conversation interrupted a step.
        this.infiniteMoveRoute([npc => {
            const offset = npc[axis]() - home
            const tileSize = 16
            const steps = Math.round(Math.abs(offset))
            const negative = steps ? offset > 0 : Math.random() < 0.5
            const distance = steps || tileSize
            if (axis === 'x') return negative ? Move.left(distance) : Move.right(distance)
            return negative ? Move.up(distance) : Move.down(distance)
        }])
    }
    return npc
}

export function Sign(name: string, text: FieldAction) {
    const event: EventDefinition = {
        name,
        async onAction(player) {
            playConfirm(player)
            if (typeof text === 'string') await player.showText(text, { fullWidth: true })
            else await text(player)
        }
    }
    return { id: name, event, hitbox }
}

export function Inspect(name: string, text: FieldAction) {
    const sign = Sign(name, text)
    // The furniture tile already blocks movement.
    sign.event.onInit = function () { this.through = true }
    return sign
}

// Pass coordinates so the first room snapshot already has the destination
// position. Resolving a named spawn later can leave the camera at the old one.
const transferring = new WeakSet<RpgPlayer>()

export function Warp(name: string, map: string, spawn: { x: number, y: number }) {
    const event: EventDefinition = {
        name,
        onInit() {
            // Keep the trigger anchored even where it overlaps the solid doorway.
            this.through = true
        },
        async onPlayerTouch(player) {
            // A player can touch two neighboring exit markers in one step.
            if (transferring.has(player)) return
            transferring.add(player)
            try {
                await player.changeMap(map, spawn)
            } finally {
                transferring.delete(player)
            }
        }
    }
    return { id: name, event, hitbox }
}

// RPGJS sends each action to all nearby events. In the lab, adjacent objects
// and NPCs can be only one tile apart, so limit actions to the cell ahead.
export function facingOnly<T extends { event: EventDefinition }>(marker: T): T {
    const action = marker.event.onAction
    if (!action) return marker
    marker.event.onAction = function (player, input) {
        const dx = this.x() - player.x()
        const dy = this.y() - player.y()
        const direction = player.getDirection()
        const vertical = direction === 'up' || direction === 'down'
        const offset = vertical ? dx : dy
        const distance = (vertical ? dy : dx) * (direction === 'up' || direction === 'left' ? -1 : 1)
        if (offset > -8 && offset <= 8 && distance > 0 && distance < 24) {
            return action.call(this, player, input)
        }
    }
    return marker
}
