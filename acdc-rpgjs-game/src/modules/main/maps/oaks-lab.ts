import { facingOnly, Inspect, TiledNpc, WalkingNpc, Warp } from '../event'
import { chooseStarter, oakGreeting, starters } from '../starters'
import { onOakAction } from '../quests/oaks-deployment'

const oak = TiledNpc('LOCALID_OAKS_LAB_PROF_OAK', 'thoms.s', 'Professor Oak', oakGreeting)
const oakGreetingAction = oak.event.onAction
oak.event.onAction = async function (player, input) {
    if (!await onOakAction(player, this)) await oakGreetingAction?.call(this, player, input)
}

export const oaksLab = {
    id: 'oaks-lab',
    events: [
        ...['LabExit5', 'LabExit6', 'LabExit7'].map(name =>
            Warp(name, 'pallet-town', { x: 354, y: 870 })),

        oak,

        TiledNpc('LOCALID_OAKS_LAB_RIVAL', 'rival-ruby', 'Rival Challenger',
            [
                "Ha! My AI says my Pokémon is 300% better than yours. It also says I have twelve Pokémon. I have one.",
                "My architecture diagram has forty-seven boxes and a dragon. The judges will be too afraid to ask questions.",
                "I'll beat you to the judges! As soon as my agent finishes arguing with my other agent about tabs."
            ]),

        TiledNpc('Aide1', 'security', 'Security',
            [
                "Someone offered me free API keys in the tall grass. I called security. I am security.",
                "Squirtle closed every open port in the lab. We're communicating by interpretive dance.",
                "The coffee machine failed its security audit. It knows what it did."
            ]),

        TiledNpc('Aide2', 'ai-enthusiast', 'AI Enthusiast',
            [
                "My AI built the entire solution in five minutes! I've spent six hours fixing it.",
                "My agent wrote the documentation first. Now we just need software that matches it.",
                "Professor Oak says to test AI-generated code. I asked my AI, and it agreed."
            ]),

        WalkingNpc('Aide3', 'ulrikke', 'Lab aide',
            "Professor Oak is researching a mysterious phenomenon called AI Slop. Early results are concerning.", 'y'),

        ...starters.map(starter => Inspect(`LOCALID_${starter.name.toUpperCase()}_BALL`,
            player => chooseStarter(player, starter))),

        ...['LOCALID_POKEDEX_1', 'LOCALID_POKEDEX_2'].map(name =>
            Inspect(name,
                "ACDC CODEX\nTrack your discoveries, badges and questionable technical decisions.")),

        ...['Computer1', 'Computer2'].map(name =>
            Inspect(name,
                "INBOX • ACDC ORGANIZERS\nSubject: Welcome to ACDC 2027!\nRemember: Commit early. Demo often. Blame the network.")),

        Inspect('LeftSign',
            "TRAINER TIPS\nPress Escape to open the menu. Even heroes need documentation."),

        Inspect('RightSign',
            "FIELD NOTES\nExplore the world, meet the judges and collect badges. Your journey to ACDC glory starts here!")
    ].map(facingOnly)
}
