import { Move, type EventDefinition, type RpgPlayer } from '@rpgjs/server'
import { talkingFace } from './portraits'

async function showFieldText(player: RpgPlayer, text: string, fullWidth = false) {
    player.playSound('rpgjs-ui-confirm', { volume: 0.35 })
    await player.showText(text, { fullWidth })
}

function randomText(text: string | string[]): string {
    return Array.isArray(text) ? text[Math.floor(Math.random() * text.length)] ?? '' : text
}

type NpcText = string | string[] | ((player: RpgPlayer) => string)

export function Npc(graphic = 'female', text: NpcText = 'Hello World !', speaker?: string): EventDefinition {
    return {
        onInit() {
            this.setGraphic(graphic)
        },
        async onAction(player) {
            const message = typeof text === 'function' ? text(player) : randomText(text)
            if (speaker !== undefined) {
                player.playSound('rpgjs-ui-confirm', { volume: 0.35 })
                await player.showText(message, { speaker, talkWith: this, face: talkingFace(graphic) })
            } else {
                await showFieldText(player, message)
            }
        }
    }
}

export function TiledNpc(name: string, graphic: string, speaker: string | undefined = undefined, text: NpcText) {
    return {
        id: name,
        event: { ...Npc(graphic, text, speaker), name },
        hitbox: { width: 12, height: 12 }
    }
}

export function WalkingNpc(name: string, graphic: string, speaker: string, text: string | string[], axis: 'x' | 'y') {
    const event: EventDefinition = {
        name,
        onInit() {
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
        },
        async onAction(player) {
            player.playSound('rpgjs-ui-confirm', { volume: 0.35 })
            await player.showText(randomText(text), { speaker, talkWith: this, face: talkingFace(graphic) })
        }
    }
    return { id: name, event, hitbox: { width: 12, height: 12 } }
}

type FieldAction = string | ((player: RpgPlayer) => Promise<void>)

export function Sign(name: string, text: FieldAction) {
    const event: EventDefinition = {
        name,
        async onAction(player) {
            if (typeof text === 'string') return showFieldText(player, text, true)
            player.playSound('rpgjs-ui-confirm', { volume: 0.35 })
            await text(player)
        }
    }

    return { id: name, event, hitbox: { width: 12, height: 12 } }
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
    return { id: name, event, hitbox: { width: 12, height: 12 } }
}

export function Inspect(name: string, text: FieldAction) {
    const sign = Sign(name, text)
    // The furniture tile already blocks movement.
    sign.event.onInit = function () { this.through = true }
    return sign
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
