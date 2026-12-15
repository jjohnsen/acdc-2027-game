// Messages between the dev bridge in the browser and the local worker.
// Used by `npm run play`. Neither side is included in production builds.
export const DEV_ACTION = 'dev-command'
export const DEV_RESULT = 'dev-result'

export type DevCommand =
    | { command: 'state' }
    | { command: 'goto', map: string, x: number, y: number }
    | { command: 'near', name: string }
    | { command: 'battle', species: string, level: number }
    | { command: 'progress', starter?: string, quests?: Record<string, string>, reset?: boolean }

export type DevRequest = DevCommand & { requestId: string }
