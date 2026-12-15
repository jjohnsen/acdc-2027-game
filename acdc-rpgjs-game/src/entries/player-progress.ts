import type { PlayerProgress, ProgressChange } from '../modules/main/player-progress'
import { defaultQuestProgress } from '../modules/main/quests'

// Stores the progress of one player. Only the game server calls it.
export class PlayerProgressObject {
    constructor(private readonly state: DurableObjectState) {}

    async fetch(request: Request) {
        const change = request.method === 'POST' ? await request.json() as ProgressChange : undefined
        // Cloudflare holds back other requests from here until the progress is saved.
        const stored = await this.state.storage.get<Partial<PlayerProgress>>('progress')
        const progress: PlayerProgress = {
            starter: stored?.starter ?? '',
            quests: { ...defaultQuestProgress(), ...stored?.quests }
        }

        let changed = false
        if (change?.action === 'set') {
            progress.starter = change.starter ?? progress.starter
            progress.quests = { ...progress.quests, ...change.quests }
            changed = true
        }
        if (change?.action === 'select-starter' && !progress.starter) {
            progress.starter = change.starter
            changed = true
        }
        if (change?.action === 'advance-quest' && progress.quests[change.questId] === change.from) {
            progress.quests = { ...progress.quests, [change.questId]: change.to }
            changed = true
        }
        if (changed) await this.state.storage.put('progress', progress)
        return Response.json({ ...progress, changed })
    }
}
