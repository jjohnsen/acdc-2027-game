import { Sign, TiledNpc, WalkingNpc, Warp } from '../event'
import { getQuestStage } from '../player-progress'
import { oaksDeployment } from '../quests/oaks-deployment'

export const palletTown = {
    id: 'pallet-town',
    events: [
        TiledNpc('LOCALID_PALLET_SIGN_LADY', 'town-guide-tom', 'Town Guide Tom',
            [
                "Welcome to Pallet Town! Professor Oak's lab? Straight that way! I have a brochure. I have several brochures.",
                "Viridian City is that way, past Route 1! ...Okay, it is actually north. My pointing is a work in progress.",
                "Free brochure! \"Ten Reasons to Visit Pallet Town.\" Reasons four to ten are also Hello World.",
                "Nobody asked for my tour. That is why I give it at full speed. Follow my finger!"
            ]),

        TiledNpc('LOCALID_PALLET_FAT_MAN', 'jaj', 'Veteran Developer',
            [
                "I come here to watch the waves. It's peaceful. Unlike our production environment.",
                "Back in my day, we called it a cloud when the server room leaked.",
                "I once deleted a production database. Now I enjoy hobbies with fewer permissions."
            ]),

        TiledNpc('LOCALID_PALLET_PROF_OAK', 'thoms.s', 'Professor Oak', player => {
            if (getQuestStage(player, oaksDeployment.id) === 'collected') {
                return "Ah, you've got my deployment package! Meet me inside the lab so we can unblock the pipeline."
            }
            const partner = player.starter()
            return partner
                ? `You and ${partner} are all set! Head north along Route 1 toward Viridian City.`
                : "Hello, challenger! Welcome to ACDC! Visit my lab before heading north. Every developer needs a starter!"
        }),

        Warp('MAP_PALLET_TOWN_PROFESSOR_OAKS_LAB', 'oaks-lab', { x: 98, y: 178 }),
        ...[16, 17, 18, 19].map(x =>
            Warp('ViridianExit' + x, 'viridian-city', { x: 370, y: 594 })),

        Sign('OaksLabSign',
            "PROFESSOR OAK'S LAB\nWhere great ideas meet questionable architecture."),

        Sign('PlayersHouseSign',
            "YOUR HOUSE\nFree Wi-Fi. Questionable architecture."),

        Sign('RivalsHouseSign',
            "RIVAL HQ\n99% confidence. 0% documentation."),

        Sign('TownSign',
            "PALLET TOWN\nWhere every legendary developer starts with Hello World."),

        Sign('Route1Sign',
            "ROUTE 1\nTHE ROAD TO PRODUCTION\nNo rollback guaranteed."),

        WalkingNpc('LOCALID_ROUTE1_MART_CLERK', 'ulrikke', 'Poké Mart Clerk',
            "Head north to Viridian City! Look for the blue roof. Our Poké Mart has free cloud trials today.", 'y'),

        WalkingNpc('LOCALID_ROUTE1_BOY', 'hero', 'Boy',
            [
                "See those ledges? You can't climb back up. Kind of like deploying directly to production.",
                "It works on my machine! Unfortunately, my machine is still back in Pallet Town.",
                "I found a bug in the tall grass. My team says it's a feature."
            ], 'x'),

        Sign('TrainerTips',
            "TRAINER TIPS\nVisit Professor Oak before heading north. Even the best developers need onboarding.")
    ]
}
