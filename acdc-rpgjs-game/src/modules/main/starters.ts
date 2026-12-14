import type { RpgPlayer } from '@rpgjs/server'
import { applyProgress, progressStore } from './player-progress'

export const starters = [
    {
        name: 'Bulbasaur',
        type: 'Grass / Poison',
        description: 'An Enterprise Architect. Still supports systems planted in 1998.',
        reaction: 'Bulbasaur? Great. Now I need architecture approval to use Tackle.'
    },
    {
        name: 'Squirtle',
        type: 'Water',
        description: 'A Security Specialist. Makes you sign in twice to use the water cooler.',
        reaction: 'Squirtle? It already blocked my demo. Apparently I need a permit for port 80.'
    },
    {
        name: 'Charmander',
        type: 'Fire',
        description: 'A Rapid Developer. Ships on Friday and spends the weekend putting out fires.',
        reaction: 'Charmander? I knew I should have backed up my slides.'
    }
] as const

type Starter = typeof starters[number]
export type StarterName = Starter['name']

export function oakGreeting(player: RpgPlayer) {
    const partner = player.starter()
    return partner
        ? `How are you and ${partner} getting along? Remember to test before the demo!`
        : 'Bulbasaur, Squirtle and Charmander are on the table. Check each Poké Ball, then choose your partner for ACDC!'
}

export async function chooseStarter(player: RpgPlayer, starter: Starter) {
    if (player.starter()) {
        await player.showText(`Your partner is ${player.starter()}. Leave this one for another Challenger!`)
        return
    }

    const choice = await player.showChoices(
        `${starter.name} (${starter.type})\n${starter.description}\nChoose ${starter.name}?`,
        [{ text: 'No', value: 'no' }, { text: 'Yes', value: 'yes' }],
        { fullWidth: true }
    )
    if (choice?.value !== 'yes' || player.starter()) return

    const store = progressStore(player)
    if (store) {
        let progress
        try {
            progress = await store.selectStarter(starter.name)
        } catch (error) {
            console.error(`[STARTERS] Failed to persist starter for ${player.id}:`, error)
            await player.showText('Starter registration is temporarily unavailable. Please try again.')
            return
        }
        applyProgress(player, progress)
        if (progress.starter !== starter.name) {
            await player.showText(`Your partner is ${progress.starter}. Leave this one for another Challenger!`)
            return
        }
    } else {
        player.starter.set(starter.name)
    }
    await player.showText(`${starter.name} is your partner now! That's one teammate who won't miss stand-up.`, { speaker: 'Professor Oak' })
    await player.showText(starter.reaction, { speaker: 'Rival Challenger' })
}