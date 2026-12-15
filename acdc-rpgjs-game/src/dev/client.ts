import { inject, RpgGui, type RpgClientEngine } from '@rpgjs/client'
import { DEV_ACTION, DEV_RESULT, type DevCommand } from './protocol'

// Expose the game as plain data so scripts and agents do not need screenshots
// to see what happened. Used by `npm run play`.
export function installDevBridge(engine: RpgClientEngine) {
    let counter = 0
    const gui = inject(RpgGui, engine.context)

    const request = (command: DevCommand, timeout = 3000) => new Promise<unknown>((resolve, reject) => {
        const requestId = `${Date.now()}-${counter++}`
        const socket = engine.socket
        const finish = () => {
            clearTimeout(timer)
            socket.off(DEV_RESULT, receive)
        }
        const receive = (data: any) => {
            if (data?.requestId !== requestId) return
            finish()
            if (data.error) return reject(new Error(data.error))
            if (data.state && (command.command === 'goto' || command.command === 'near')) {
                // Movement prediction can otherwise keep the position from before the jump.
                engine.interruptCurrentPlayerMovement()
                engine['applyAuthoritativeState'](data.state)
            }
            resolve(data.state ?? data)
        }
        const timer = setTimeout(() => {
            finish()
            reject(new Error(`No reply to ${command.command} from the local worker`))
        }, timeout)
        socket.on(DEV_RESULT, receive)
        socket.emit('action', { action: DEV_ACTION, data: { ...command, requestId } })
    })

    const view = () => {
        const player = engine.scene.getCurrentPlayer() as any
        return {
            map: engine.scene.data()?.id,
            x: player && Math.round(player.x()),
            y: player && Math.round(player.y()),
            guis: Object.values(gui.getAll())
                .filter(entry => entry.display() && !entry.autoDisplay)
                .map(entry => ({ id: entry.name, openId: entry.openId, data: entry.data() }))
        }
    }

    // Continue a dialogue or answer a choice without waiting for the typewriter.
    const answer = (choice?: number) => {
        const entry = gui.get('rpg-dialog')
        gui.guiClose('rpg-dialog', choice, entry?.openId)
    }

    const act = () => engine.processAction('action')

    Object.assign(window, { acdcDev: { request, view, answer, act } })
    void keepPosition(view, request)
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Code changes reload the page and every login starts in Pallet Town. Return to
// the last position in this tab. play.mjs stores "off" to always begin at start.
async function keepPosition(
    view: () => { map?: string, x?: number, y?: number },
    request: (command: DevCommand) => Promise<unknown>
) {
    const key = 'acdc-dev-position'
    const account = () => localStorage.getItem('acdc-quest-account')
    const saved = sessionStorage.getItem(key)
    if (saved === 'off') return

    const onMap = () => {
        const { map, x, y } = view()
        return map && x !== undefined && y !== undefined ? { map, x, y } : undefined
    }
    while (!onMap()) await sleep(100)

    try {
        const last = saved && JSON.parse(saved)
        if (last && last.account === account()) {
            // Messages sent before the first sync is done can break the position.
            await sleep(500)
            await request({ command: 'goto', map: last.map, x: last.x, y: last.y })
            for (let i = 0; i < 50 && onMap()?.map !== last.map; i++) await sleep(100)
        }
    } catch (error) {
        console.warn('[dev] Could not return to the last position:', error)
    }

    setInterval(() => {
        const position = onMap()
        if (position && sessionStorage.getItem(key) !== 'off') {
            sessionStorage.setItem(key, JSON.stringify({ ...position, account: account() }))
        }
    }, 300)
}
