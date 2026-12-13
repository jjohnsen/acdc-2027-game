import { type EventDefinition, type RpgPlayer } from '@rpgjs/server'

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

export function Sign(name: string, text: string) {
    const event: EventDefinition = {
        name,
        async onAction(player) {
            await showFieldText(player, text, true)
        }
    }

    return { id: name, event, hitbox: { width: 12, height: 12 } }
}