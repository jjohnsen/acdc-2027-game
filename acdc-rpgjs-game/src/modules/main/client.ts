/// <reference types="vite/client" />
import { defineModule } from '@rpgjs/common'
import type { RpgClient } from '@rpgjs/client'
import { signal } from 'canvasengine'
import OrganizerHud from './components/organizer-hud.ce'
import ProgressOverlay from './components/progress-overlay.ce'
import Battle from './components/battle.ce'
import StartMenu from './components/start-menu.ce'
import MapScene from './components/map-scene.ce'
import PlayerLabel from './components/player-label.ce'
import { battleSounds } from './components/battle-sounds'
import { hideLoading, showLoading } from './loading'
import './components/organizer-hud.css'
import './components/progress-overlay.css'
import './components/start-menu.css'
import './components/field-dialog.css'
import './components/battle.css'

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
    engine: {
        // Show the login form and its error again.
        onConnectError: hideLoading
    },
    sceneMap: {
        component: MapScene,
        onBeforeLoading: showLoading,
        onAfterLoading: hideLoading,
        onChanges(scene, { partial }) {
            // RPGJS 5.5.2 trusts only the first position after a map change. A late
            // movement reply from the old room can then move the player back, which
            // leaves them invisible. Trust every full position until the map is ready.
            const engine = (scene as any).engine
            const position = (partial as any)?.players?.[engine.playerId]
            if (engine.mapTransitionInProgress && Number.isFinite(position?.x) && Number.isFinite(position?.y)) {
                engine.awaitingTransferSpawnSync = true
            }
        }
    },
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
    sounds: battleSounds,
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
    }, {
        id: 'battle',
        component: Battle
    }]
})
