import { defineModule } from "@rpgjs/common";
import { RpgServer } from "@rpgjs/server";
import { player } from './player'
import { getAccount } from "./accounts";
import { keepReturningSession, registerSessionServer } from './sessions';
import { registerProgressServer } from './player-progress';
import { maps } from './maps/index';

export default defineModule<RpgServer>({
  engine: {
    async auth(server, socket) {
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
      await keepReturningSession(server, socket.conn);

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
  maps
});
