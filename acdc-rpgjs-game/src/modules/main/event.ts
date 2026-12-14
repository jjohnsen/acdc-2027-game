import { Move, type EventDefinition, type RpgPlayer } from '@rpgjs/server'

async function showFieldText(player: RpgPlayer, text: string, fullWidth = false) {
    player.playSound('rpgjs-ui-confirm', { volume: 0.35 })
    await player.showText(text, { fullWidth })
}

export function Npc(graphic = 'female', text = 'Hello World !'): EventDefinition {
    return {
        onInit() {
            this.setGraphic(graphic)
        },
        async onAction(player) {
            await showFieldText(player, text)
        }
    }
}

export function TiledNpc(name: string, graphic: string, text: string) {
    return {
        id: name,
        event: { ...Npc(graphic, text), name },
        hitbox: { width: 12, height: 12 }
    }
}

export function WalkingNpc(name: string, graphic: string, speaker: string, text: string, axis: 'x' | 'y') {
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
            await player.showText(text, { speaker, talkWith: this })
        }
    }
    return { id: name, event, hitbox: { width: 12, height: 12 } }
}

export function Sign(name: string, text: string) {
    const event: EventDefinition = {
        name,
        async onAction(player) {
            await showFieldText(player, text, true)
        }
    }

    return { id: name, event, hitbox: { width: 12, height: 12 } }
}
