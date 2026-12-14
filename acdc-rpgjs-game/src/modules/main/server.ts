import { defineModule } from "@rpgjs/common";
import { RpgServer } from "@rpgjs/server";
import { player } from './player'
import { facingOnly, Inspect, Npc, Sign, TiledNpc, WalkingNpc, Warp } from "./event";
import { getAccount } from "./accounts";
import { registerSessionServer } from './sessions';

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
          "Welcome to Route 1! Need supplies? Visit our Poké Mart in Viridian City. We accept Poké Dollars, not Copilot Credits.", 'y'),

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
      id: 'oaks-lab',
      events: [
        ...['LabExit5', 'LabExit6', 'LabExit7'].map(name =>
          Warp(name, 'pallet-town', { x: 354, y: 870 })),

        TiledNpc('LOCALID_OAKS_LAB_PROF_OAK', 'thoms.s', 'Professor Oak',
          "Welcome to ACDC, challenger! Three days of building, bugs and brilliant ideas await. First, choose your starter Pokémon!"),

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

        Inspect('LOCALID_BULBASAUR_BALL',
          "BULBASAUR • GRASS / POISON\nStable. Reliable. Legacy-friendly. A solid choice for enterprise architecture."),

        Inspect('LOCALID_SQUIRTLE_BALL',
          "SQUIRTLE • WATER\nSecurity first. Firewall always. Has never exposed an API without authentication."),

        Inspect('LOCALID_CHARMANDER_BALL',
          "CHARMANDER • FIRE\nMoves fast. Breaks production. Its tail flame burns brighter during critical incidents."),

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
