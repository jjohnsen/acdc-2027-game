import { Direction } from '@rpgjs/common'
import type { RpgPlayer } from '@rpgjs/server'
import { facingOnly, Inspect, playConfirm, TiledNpc, WalkingNpc, Warp } from '../event'
import { onMartClerkAction } from '../quests/oaks-deployment'

const offers = [
    {
        shelf: 'StorageShelf',
        name: 'Cloud Storage',
        description: 'Keep a spare copy of every field note.',
        demo: 'Professor Oak deleted his field notes! You restored yesterday’s backup. All 151 entries are back.'
    },
    {
        shelf: 'ComputeShelf',
        name: 'Cloud Compute',
        description: 'Add more servers when the crowd arrives.',
        demo: 'The Gym opened registration. Four extra servers handled the rush and shut down again before lunch.'
    },
    {
        shelf: 'QueueShelf',
        name: 'Message Queue',
        description: 'Hold orders until the shop is ready.',
        demo: 'The Mart went offline mid-sale. All 42 orders waited in the queue and shipped when the clerk plugged the router back in.'
    }
] as const

type CloudTrial = typeof offers[number]['name']
const speaker = 'Poké Mart Clerk'
// Intentionally not persisted: the trial only matters inside the mart. It is
// lost on reconnect or map transfer, and that is fine.
const activeTrials = new WeakMap<RpgPlayer, CloudTrial>()

async function welcome(player: RpgPlayer) {
    const trial = activeTrials.get(player)
    const tip = trial
        ? `Try ${trial} at the terminal above me or swap it at the middle shelf.`
        : 'Face the middle shelf from the left to pick a free trial. Test it at the terminal just above this counter.'
    await player.showText('Poké Mart — The Cloud Marketplace\n' + tip, { speaker })
    await onMartClerkAction(player)
}

async function runDemo(player: RpgPlayer) {
    const trial = offers.find(offer => offer.name === activeTrials.get(player))
    await player.showText(trial ? trial.name + ' demo\n' + trial.demo
        : 'Demo terminal\nPick a free cloud trial from the middle shelf first.', { fullWidth: true })
}

function marketplaceEvents() {
    const clerk = TiledNpc('LOCALID_VIRIDIAN_MART_CLERK', 'ulrikke', speaker, 'Welcome to The Cloud Marketplace!')
    clerk.event.onInit = function () {
        this.setGraphic('ulrikke')
        this.changeDirection(Direction.Right)
    }
    clerk.event.onAction = async function (player) {
        playConfirm(player)
        await onMartClerkAction(player)
    }
    return [
        ...[3, 4, 5].map(x => Warp('MartExit' + x, 'viridian-city', { x: 578, y: 326 })),
        clerk,
        // The clerk stands two tiles away. Put the action on the solid counter between us.
        Inspect('MartCounter', welcome),
        Inspect('MartTerminal', runDemo),
        ...offers.map(offer => Inspect(offer.shelf, async player => {
            const active = activeTrials.get(player)
            if (active === offer.name) return runDemo(player)
            const prompt = active ? `Swap ${active} for this trial?` : 'Try it for free?'
            const choice = await player.showChoices(
                `${offer.name}\n${offer.description}\n${prompt}`,
                [{ text: 'Cancel', value: 'cancel' }, { text: 'Try it', value: 'try' }],
                { fullWidth: true }
            )
            if (choice?.value !== 'try') return
            activeTrials.set(player, offer.name)
            await player.showText(`${offer.name} is ready! Try the demo at the terminal above the counter.`, { speaker })
        })),
        WalkingNpc('MartYoungster', 'it-consultant', 'Junior Developer',
            'I tried Cloud Compute for my homework. It found 16 ways to get the same wrong answer.', 'x'),
        WalkingNpc('MartShopper', 'female', 'Shopper',
            'I use Cloud Storage for my backups. My last backup used to be a sticky note.', 'y')
    ].map(facingOnly)
}

export const viridianCityMart = {
    id: 'viridian-city-mart',
    events: marketplaceEvents()
}
