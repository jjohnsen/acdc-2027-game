import {
    RpgServerDurableObject,
    createRpgServerWorker,
} from "@rpgjs/server/cloudflare";
import ServerModule from "../server";

export { RpgServerDurableObject };
export { PlayerProgressObject } from './player-progress';

interface Env extends Record<string, unknown> {
    RPGJS_ROOMS: DurableObjectNamespace;
    PLAYER_PROGRESS: DurableObjectNamespace;
    RPGJS_MAP_UPDATE_TOKEN: string;
    ASSETS: { fetch(request: Request): Promise<Response> };
}

const rooms = createRpgServerWorker(ServerModule, {
    binding: "RPGJS_ROOMS",
    partiesPath: "/parties/main",
});

export default {
    fetch(request: Request, env: Env, ctx: ExecutionContext) {
        if (new URL(request.url).pathname.startsWith("/parties/")) {
            return rooms.fetch(request, env, ctx);
        }
        return env.ASSETS.fetch(request);
    },
};