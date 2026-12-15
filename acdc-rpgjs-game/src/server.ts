import { createServer, provideServerModules } from "@rpgjs/server";
import { provideMain } from "./modules/main";
import { provideTiledMap } from "@rpgjs/tiledmap/server";
import { devModule } from "./dev/server";

export default createServer({
    providers: [
      provideMain(),
      // Initial sync precedes the named spawn teleport. Include town in the fourth chunk row.
      provideTiledMap({ basePath: "map", streaming: { loadRadius: 3 } }),
      // Wrangler replaces NODE_ENV when bundling, so deployed workers omit the dev commands.
      provideServerModules(process.env.NODE_ENV === "development" ? [devModule] : []),
    ]
  });
