import { starters } from '../modules/main/starters'
import { oaksDeployment } from '../modules/main/quests/oaks-deployment'
import type { PlayerProgress } from '../modules/main/player-progress'

export class PlayerProgressObject {
    constructor(private readonly state: DurableObjectState) {}

    async fetch(request: Request) {
        const initial: PlayerProgress = { starter: '', oaksDeployment: oaksDeployment.stages[0] }
        if (request.method === 'GET') {
            return Response.json(await this.state.storage.get<PlayerProgress>('progress') ?? initial)
        }
        if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
        const input = await request.json() as { action?: string, starter?: string, expected?: string, next?: string }
        if (input.action === 'starter' && starters.some(starter => starter.name === input.starter)) {
            return Response.json(await this.state.storage.transaction(async storage => {
                const progress = await storage.get<PlayerProgress>('progress') ?? initial
                if (!progress.starter) {
                    progress.starter = input.starter as PlayerProgress['starter']
                    await storage.put('progress', progress)
                }
                return progress
            }))
        }
        const [notStarted, collected, completed] = oaksDeployment.stages
        if (input.action === 'advance' && (
            (input.expected === notStarted && input.next === collected) ||
            (input.expected === collected && input.next === completed)
        )) {
            return Response.json(await this.state.storage.transaction(async storage => {
                const progress = await storage.get<PlayerProgress>('progress') ?? initial
                const changed = !!progress.starter && progress.oaksDeployment === input.expected
                if (changed) {
                    progress.oaksDeployment = input.next as PlayerProgress['oaksDeployment']
                    await storage.put('progress', progress)
                }
                return { ...progress, changed }
            }))
        }
        return new Response('Invalid progress transition', { status: 400 })
    }
}