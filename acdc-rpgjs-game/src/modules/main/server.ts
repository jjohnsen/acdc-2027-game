import { defineModule } from "@rpgjs/common";
import { RpgServer } from "@rpgjs/server";
import { player } from './player'
import { facingOnly, Inspect, Npc, Sign, TiledNpc, WalkingNpc, Warp } from "./event";
import { getAccount } from "./accounts";
import { registerSessionServer } from './sessions';
import { chooseStarter, oakGreeting, starters } from './starters';
import { marketplaceEvents } from './marketplace';
import { onOakAction } from './quests/oaks-deployment';
import { registerProgressServer } from './player-progress';

const oak = TiledNpc('LOCALID_OAKS_LAB_PROF_OAK', 'thoms.s', 'Professor Oak', oakGreeting)
const oakGreetingAction = oak.event.onAction
oak.event.onAction = async function (player, input) {
  if (!await onOakAction(player, this)) await oakGreetingAction?.call(this, player, input)
}

export default defineModule<RpgServer>({
  engine: {
    auth(server, socket) {
      const { token } = socket.handshake.query;

      if (typeof token !== "string") {
        throw new Error("Unauthorized");
      }

      const playerId = token;
      const account = getAccount(playerId);

      if (!account) {
        throw new Error("Unknown account");
      }

      // Link this room to its server and reject reconnects during session deletion.
      registerSessionServer(server, playerId);
      registerProgressServer(server);

      // TODO: Enforce one active session per player across all rooms.
      // Current implementation only enforces exclusivity within a room.
      const room = server.room as unknown as any;
      for (const conn of room.getConnections()) {
        const state = conn.state as { publicId?: string };

        if (state?.publicId === playerId && conn.id !== socket.conn.id) {
          console.log(`[SESSION REPLACED] ${playerId}: ${conn.id}`);
          conn.close(4401, "Session replaced");
        }
      }

      console.log(`[AUTH] ${playerId} | ${server.getCurrentRoomId()}`);
      console.table(account);

      return {
        id: account.id,
        data: account
      };
    }
  },
  player,
  maps: [
    {
      id: 'pallet-town',
      events: [
        TiledNpc('LOCALID_PALLET_SIGN_LADY', 'female', 'Town Guide',
          "Welcome to Pallet Town! Every legendary developer starts somewhere. Usually with Hello World."),

        TiledNpc('LOCALID_PALLET_FAT_MAN', 'jaj', 'Veteran Developer',
          [
            "I come here to watch the waves. It's peaceful. Unlike our production environment.",
            "Back in my day, we called it a cloud when the server room leaked.",
            "I once deleted a production database. Now I enjoy hobbies with fewer permissions."
          ]),

        TiledNpc('LOCALID_PALLET_PROF_OAK', 'thoms.s', 'Professor Oak',
          "Hello, challenger! Welcome to ACDC! Visit my lab before heading north. Every developer needs a starter!"),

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
    },
    {
      id: 'viridian-city',
      events: [
        ...[22, 23, 24, 25].map(x =>
          Warp('Route1Exit' + x, 'pallet-town', { x: 274, y: 34 })),

        Inspect('ViridianSign', "VIRIDIAN CITY\nSouth • Route 1 to Pallet Town"),
        Inspect('GymSign', "VIRIDIAN GYM\nClosed until the leader approves the last pull request."),
        Inspect('NorthTips', "TRAINER TIPS\nThe northern road leads to Route 2. The trail is closed today."),
        Inspect('SouthTips', "TRAINER TIPS\nHead south for Route 1 and Professor Oak's lab in Pallet Town."),
        Inspect('HouseDoor', "A handwritten note reads: Working from home. Please knock after the demo."),
        Inspect('GymDoor', "The Gym door is locked."),
        Inspect('SchoolDoor', "TRAINER SCHOOL\nToday's lesson: Save before you experiment."),
        Warp('MartDoor', 'viridian-city-mart', { x: 66, y: 98 }),
        Inspect('CenterDoor', "POKÉMON CENTER\nOur healing machine is restarting. Please wait outside."),

        TiledNpc('CityGuide', 'female', 'City Guide',
          "Welcome to Viridian City! The school is just south of here. The Gym is on the hill northeast of town."),
        TiledNpc('Gardener', 'jaj', 'Gardener',
          "I automated the sprinklers. That pond used to be a flower bed.")
      ]
    },
    {
      id: 'viridian-city-mart',
      events: marketplaceEvents()
    },
    {
      id: 'oaks-lab',
      events: [
        ...['LabExit5', 'LabExit6', 'LabExit7'].map(name =>
          Warp(name, 'pallet-town', { x: 354, y: 870 })),

        oak,

        TiledNpc('LOCALID_OAKS_LAB_RIVAL', 'hero', 'Rival Challenger',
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
    },
    {
      id: 'simplemap',
      events: [{
        id: 'npc',
        x: 300,
        y: 400,
        event: Npc()
      }]
    }
  ]
});
