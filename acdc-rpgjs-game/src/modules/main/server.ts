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
        TiledNpc('LOCALID_PALLET_SIGN_LADY', 'female', 'New in town? Read the signs to find your way around.'),
        TiledNpc('LOCALID_PALLET_FAT_MAN', 'jaj', 'I come down here to watch the waves. The road north is much busier.'),
        TiledNpc('LOCALID_PALLET_PROF_OAK', 'thoms.s', 'Hello there! Route 1 starts just north of town. Be careful in the tall grass.'),
        Warp('MAP_PALLET_TOWN_PROFESSOR_OAKS_LAB', 'oaks-lab', { x: 98, y: 178 }),
        Sign('OaksLabSign', "Professor Oak's Pokemon Research Lab"),
        Sign('PlayersHouseSign', 'Your house'),
        Sign('RivalsHouseSign', "Your rival's house"),
        Sign('TownSign', 'Welcome to Pallet Town!'),
        Sign('Route1Sign', 'ROUTE 1\nPALLET TOWN - VIRIDIAN CITY'),
        WalkingNpc('LOCALID_ROUTE1_MART_CLERK', 'ulrikke', 'Poké Mart Clerk',
          'I work at the Poké Mart in Viridian City. Follow this road north and come visit us!', 'y'),
        WalkingNpc('LOCALID_ROUTE1_BOY', 'hero', 'Boy',
          'See those ledges? I take the long way around them on my way north!', 'x'),
        Sign('TrainerTips', 'Trainer Tips: Visit Professor Oak before heading north to Route 1.')
      ]
    },
    {
      id: 'oaks-lab',
      events: [
        ...['LabExit5', 'LabExit6', 'LabExit7'].map(name => Warp(name, 'pallet-town', { x: 354, y: 870 })),
        TiledNpc('LOCALID_OAKS_LAB_PROF_OAK', 'thoms.s',
          'Professor Oak: Welcome to my lab! Take a look at the three Poké Balls on the table.'),
        TiledNpc('LOCALID_OAKS_LAB_RIVAL', 'hero', 'I’ve been here all morning and I still can’t decide which one I like best.'),
        TiledNpc('Aide1', 'jaj', 'I study Pokémon habitats. These shelves hold field notes from all over Kanto.'),
        TiledNpc('Aide2', 'female', 'Our latest sightings came from Route 1, just north of town.'),
        WalkingNpc('Aide3', 'ulrikke', 'Lab aide', 'Professor Oak is putting together a guide to every Pokémon in Kanto.', 'y'),
        Inspect('LOCALID_BULBASAUR_BALL', 'Bulbasaur • Grass / Poison. A seed grows on its back from birth.'),
        Inspect('LOCALID_SQUIRTLE_BALL', 'Squirtle • Water. Its round shell helps it glide through water.'),
        Inspect('LOCALID_CHARMANDER_BALL', 'Charmander • Fire. Its tail flame flickers with its mood.'),
        ...['LOCALID_POKEDEX_1', 'LOCALID_POKEDEX_2'].map(name =>
          Inspect(name, 'A brand-new Pokédex. Its first page is still blank.')),
        ...['Computer1', 'Computer2'].map(name =>
          Inspect(name, 'Inbox • Pokémon League. Trainer registration is now open at the Indigo Plateau.')),
        Inspect('LeftSign', 'Lab notes • Press Escape to open the menu.'),
        Inspect('RightSign', 'Field notes • Record where and when you spot each Pokémon.')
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
