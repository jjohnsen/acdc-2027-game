import {
    RpgPlayer,
    type RpgWritableSignal,
    type RpgPlayerHooks,
    Components
} from '@rpgjs/server'

import { getAccount, type Role } from './accounts'
import { getTeam } from './teams'
import { configureSessionManagement } from './sessions'
import { playerSprites } from './sprites'
import { oakGreeting, type StarterName } from './starters'
import { isCodexUnlocked, oaksDeployment } from './quests/oaks-deployment'
import { applyProgress, getQuestStage, progressStore } from './player-progress'
import { toggleProgressOverlay } from './progress-overlay'

// Extend RPGJS with custom player properties.
// https://v5.rpgjs.dev/hooks/server-player-hooks
declare module '@rpgjs/server' {
    interface RpgPlayer {
        starter: RpgWritableSignal<StarterName | ''>
        role: RpgWritableSignal<Role | ''>
        teamId: RpgWritableSignal<string>
        teamName: RpgWritableSignal<string>
        teamColor: RpgWritableSignal<string>
    }
}

export const player: RpgPlayerHooks = {

    // Synchronize properties with clients without saving
    // account and team information in the player savegame.
    // https://v5.rpgjs.dev/hooks/server-player-hooks
    props: {
        starter: {
            $default: '',
            $syncWithClient: false,
            $permanent: true
        },
        role: {
            $default: '',
            $syncWithClient: true,
            $permanent: false
        },
        teamId: {
            $default: '',
            $syncWithClient: true,
            $permanent: false
        },
        teamName: {
            $default: '',
            $syncWithClient: true,
            $permanent: false
        },
        teamColor: {
            $default: '',
            $syncWithClient: true,
            $permanent: false
        }
    },

    // Initialize account properties after authentication.
    // Called for each room connection, including map transfers.
    // https://v5.rpgjs.dev/advanced/auth
    async onAuthSuccess(player, auth) {
        const account = getAccount(player.id)

        if (!account) {
            throw new Error('Unknown account')
        }

        const team = getTeam(account.teamId)

        const store = progressStore(player)
        if (store) {
            try {
                let progress = await store.read()
                if (!progress.starter && player.starter()) {
                    progress = await store.selectStarter(player.starter() as StarterName)
                }
                applyProgress(player, progress)
            } catch (error) {
                console.error(`[PLAYER PROGRESS] Failed to hydrate progress for ${player.id}:`, error)
            }
        }

        player.name = account.name
        player.role.set(account.role)
        player.teamId.set(team?.id ?? '')
        player.teamName.set(team?.name ?? '')
        player.teamColor.set(team?.color ?? '')

        console.log(`[AUTH SUCCESS] Player: ${player.id}`)
    },

    // Initialize the player and enter the starting map.
    // https://v5.rpgjs.dev/hooks/server-player-hooks
    onConnected(player) {
        console.log(`[CONNECTED] Player: ${player.id}`)

        player.setGraphic(getAccount(player.id)?.graphic ?? 'hero')
        player.setHitbox(12, 12)
        player.changeMap('pallet-town', 'start')


        // player.changeMap('simplemap', {
        //     x: 300,
        //     y: 300
        // })
    },

    // onAccepted(player, { connection }) {
    //     connection.setState({ ...connection.state, connectedAt: Date.now(), lastInputAt: null })
    // },

    onDisconnected(player) {
        console.log(`[DISCONNECTED] Player: ${player.id}`)
    },

    // Configure components displayed above the player.
    // https://v5.rpgjs.dev/api/player/components
    onJoinMap(player, map) {
        console.log(`[JOIN MAP] Player: ${player.id} Map: ${map.id}`)

        configureSessionManagement(player, map)

        player.setComponentsTop([
            { ...Components.text('{name}', {
                fill: '#ffffff',
                fontSize: 12
            }), id: 'acdc:player-label' },
            { ...Components.text(
                player.teamId() ? '{teamName}' : '{role}',
                {
                    fill: player.teamColor() || '#aaddff',
                    fontSize: 10
                }
            ), id: 'acdc:player-label' }
        ])

        if (map.id === 'oaks-lab' && !player.starter()) {
            void player.showText(oakGreeting(player), { speaker: 'Professor Oak' })
        }
    },

    onLeaveMap(player, map) {
        console.log(`[LEAVE MAP] Player: ${player.id} Map: ${map.id}`)
    },

    // Handle player input on the server.
    // https://v5.rpgjs.dev/hooks/server-player-hooks
    async onInput(player, { action }) {
        if (action === 'map-overlay') {
            const data = player.getCurrentMap()?.data()
            if (!data) return
            player.emit('map-overlay', {
                markers: Object.values<{ x: number, y: number }>(data.positions ?? {}).map(({ x, y }) => [x, y]),
                blocks: (data.hitboxes ?? []).filter(box => box.z === 0)
                    .map(({ x, y, width, height }) => [x, y, width, height])
            })
            return
        }
        if (action === 'escape') {
            const store = progressStore(player)
            if (store) {
                try {
                    applyProgress(player, await store.read())
                } catch (error) {
                    console.error(`[PLAYER PROGRESS] Failed to refresh progress for ${player.id}:`, error)
                }
            }
            player.callMainMenu({
                entries: isCodexUnlocked(getQuestStage(player, oaksDeployment.id)) ? [{
                    id: 'acdc-codex',
                    label: 'ACDC Codex',
                    before: 'exit',
                    panel: {
                        title: 'ACDC Codex',
                        list: [{ id: 'starter', title: player.starter(), subtitle: 'Starter Pokémon' }]
                    }
                }] : []
            })
        }
        if (action === 'progress-overlay') {
            await toggleProgressOverlay(player)
            return
        }
        if (action === 'cycle-sprite') {
            const currentIndex = playerSprites.indexOf(String(player.graphics()[0]))
            player.setGraphic(playerSprites[(currentIndex + 1) % playerSprites.length])
        }
    }
}
