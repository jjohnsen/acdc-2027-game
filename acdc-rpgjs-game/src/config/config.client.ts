/// <reference types="vite/client" />
import { provideClientGlobalConfig, provideClientModules, Presets, withMobile, type RpgClientEngine } from "@rpgjs/client";
import { provideMain } from "../modules/main";
import { provideTiledMap } from "@rpgjs/tiledmap/client";
import mainClient from "../modules/main/client";
import { portraitSheets } from "../modules/main/portraits";
import { playerSprites } from "../modules/main/sprites";

export default {
  providers: [
    provideTiledMap({
      basePath: "map",
    }),
    provideClientGlobalConfig(),
    provideMain(),
    provideClientModules([
      mainClient,
      withMobile(),
      // Text access to the running game for `npm run play`. Not in production builds.
      ...(import.meta.env.DEV ? [{
        engine: {
          async onStart(engine: RpgClientEngine) {
            (await import("../dev/client")).installDevBridge(engine);
          }
        }
      }] : []),
      {
        spritesheets: [
          ...playerSprites.map(id => ({
            id,
            image: `spritesheets/${id}.png`,
            ...Presets.RMSpritesheet(3, 4)
          })),
          ...portraitSheets
        ]
      }
    ])
  ],
};
