import { provideClientGlobalConfig, provideClientModules, Presets, withMobile } from "@rpgjs/client";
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
