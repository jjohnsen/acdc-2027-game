import { defineModule } from "@rpgjs/common";
import { RpgServer } from "@rpgjs/server";
import { player } from './player'
import { Npc, Sign, TiledNpc, WalkingNpc } from "./event";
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
