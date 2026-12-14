import { provideClientGlobalConfig, provideClientModules, Presets, withMobile } from "@rpgjs/client";
import { provideMain } from "../modules/main";
import { provideTiledMap } from "@rpgjs/tiledmap/client";
import mainClient from "../modules/main/client";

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
          {
            id: 'hero',
            image: 'spritesheets/hero.png',
            ...Presets.RMSpritesheet(3, 4)
          },
          {
            id: 'female',
            image: 'spritesheets/female.png',
            ...Presets.RMSpritesheet(3, 4)
          },
          {
            id: 'jaj',
            image: 'spritesheets/jaj.png',
            ...Presets.RMSpritesheet(3, 4)
          },
          {
            id: 'ulrikke',
            image: 'spritesheets/ulrikke.png',
            ...Presets.RMSpritesheet(3, 4)
          },
          {
            id: 'thoms.s',
            image: 'spritesheets/thoms.s.png',
            ...Presets.RMSpritesheet(3, 4)
          }
        ]
      }
    ])
  ],
};
