import { startGame, provideMmorpg } from "@rpgjs/client";
import { accountQuery, provideAccount } from "@rpgjs/account/client";
import configClient from "./config/config.client";
import { showLoading } from "./modules/main/loading";
import { TextureSource } from 'pixi.js'

import "@rpgjs/ui-css/index.css";

const storageKey = "acdc-quest-account";
if (localStorage.getItem(storageKey)) showLoading();

TextureSource.defaultOptions.scaleMode = 'nearest'

startGame({
  providers: [
    provideAccount({
      client: {
        allowSignUp: false,
        storageKey,
        signIn: async (credentials) => {
          showLoading();
          // Passwords are not checked yet. See todo.md.
          return { token: credentials.identifier };
        },
      },
    }),
    ...configClient.providers,
    provideMmorpg({ deferConnection: true, query: accountQuery }),
  ],
});
