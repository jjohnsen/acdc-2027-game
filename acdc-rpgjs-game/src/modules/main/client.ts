/// <reference types="vite/client" />
import { defineModule } from '@rpgjs/common'
import type { RpgClient } from '@rpgjs/client'
import { signal } from 'canvasengine'
import OrganizerHud from './components/organizer-hud.ce'
import MapScene from './components/map-scene.ce'
import PlayerLabel from './components/player-label.ce'
import './components/organizer-hud.css'
import './components/field-dialog.css'

export default defineModule<RpgClient>({
    sceneMap: { component: MapScene },
    sprite: {
        components: { 'acdc:player-label': PlayerLabel },
        onInit(sprite) {
            Object.assign(sprite, {
                role: signal(''),
                teamId: signal(''),
                teamName: signal(''),
                teamColor: signal('')
            })
        }
    },
    gui: [{
        id: 'organizer-hud',
        component: OrganizerHud,
        autoDisplay: true
    }]
})
