import { type EventDefinition } from '@rpgjs/server'

export function Npc(graphic = 'female', text = 'Hello World !'): EventDefinition {
    return {
        onInit() {
            this.setGraphic(graphic)
        },
        async onAction(player) {
            await player.showText(text)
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
            await player.showText(text)
        }
    }

    return { id: name, event, hitbox: { width: 12, height: 12 } }
}