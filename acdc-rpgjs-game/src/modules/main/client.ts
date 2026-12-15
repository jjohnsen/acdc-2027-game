/// <reference types="vite/client" />
import { defineModule } from '@rpgjs/common'
import type { RpgClient } from '@rpgjs/client'
import { signal } from 'canvasengine'
import OrganizerHud from './components/organizer-hud.ce'
import ProgressOverlay from './components/progress-overlay.ce'
import StartMenu from './components/start-menu.ce'
import MapScene from './components/map-scene.ce'
import PlayerLabel from './components/player-label.ce'
import './components/organizer-hud.css'
import './components/progress-overlay.css'
import './components/start-menu.css'
import './components/field-dialog.css'

if (typeof window !== 'undefined') {
    const navigateChoices = (event: KeyboardEvent) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        if (!document.querySelector('.rpg-ui-dialog-layer[data-closing="false"] .rpg-ui-dialog-choices > :nth-child(2):last-child')) return
        event.preventDefault()
        event.stopImmediatePropagation()
        if (event.repeat) return
        const key = event.key === 'ArrowLeft' ? 'ArrowUp' : 'ArrowDown'
        const keyCode = key === 'ArrowUp' ? 38 : 40
        const options = { key, code: key, keyCode, bubbles: true, cancelable: true }
        document.dispatchEvent(new KeyboardEvent('keydown', options))
        window.setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', options)), 90)
    }
    window.addEventListener('keydown', navigateChoices, true)
    import.meta.hot?.dispose(() => window.removeEventListener('keydown', navigateChoices, true))
}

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
    }, {
        id: 'progress-overlay',
        component: ProgressOverlay
    }, {
        id: 'start-menu',
        component: StartMenu
    }]
})
