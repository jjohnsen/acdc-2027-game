import { defineModule } from "@rpgjs/common";
import type { RpgServer, RpgServerEngine } from "@rpgjs/server";
import { player } from './player'
import { getAccount } from "./accounts";
import { registerProgressServer } from './player-progress';
import { maps } from './maps/index';
import { checkTallGrass } from './battle';

// On login, RPGJS 5.4.2 prepares the session and then cleans up sessions that
// disconnected more than five minutes ago. The prepared session still has its old
// disconnect time, so a returning player loses it and gets a random player ID.
// Mark it as connected before the cleanup runs.
export async function keepReturningSession(server: RpgServerEngine, connection: unknown) {
  const sessions = server as unknown as {
    getPrivateId(connection: unknown): string
    updateSessionConnection(privateId: string, connected: boolean): Promise<void>
  };
  await sessions.updateSessionConnection(sessions.getPrivateId(connection), true);
}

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

      registerProgressServer(server);
      await keepReturningSession(server, socket.conn);

      // TODO: Enforce one active session per player across all rooms.
      // Current implementation only enforces exclusivity within a room.
      const room = server.room as unknown as any;
      for (const conn of room.getConnections()) {
        const state = conn.state as { publicId?: string };

        if (state?.publicId === playerId && conn.id !== socket.conn.id) {
          console.log(`[SESSION REPLACED] ${playerId}: ${conn.id}`);
          // Detach it first. A dead connection can stay open for minutes, and RPGJS
          // would send it the NPCs instead of the new page.
          conn.setState({});
          conn.close(4401, "Session replaced");
        }
      }

      console.log(`[AUTH] ${playerId} | ${server.getCurrentRoomId()}`);

      return {
        id: account.id,
        data: account
      };
    }
  },
  player,
  map: {
    onTick: map => checkTallGrass(map)
  },
  maps
});
