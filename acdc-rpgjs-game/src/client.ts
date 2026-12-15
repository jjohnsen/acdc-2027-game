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
          console.log("Sign-in:", credentials);
          showLoading();
          return {
            token: credentials.identifier
          };          

          // const response = await fetch("/api/sign-in", {
          //   method: "POST",
          //   headers: { "content-type": "application/json" },
          //   body: JSON.stringify(credentials),
          // });
          // if (!response.ok) throw new Error("Sign-in failed");
          // return response.json();
        },
      },
    }),
    ...configClient.providers,
    provideMmorpg({ deferConnection: true, query: accountQuery }),
  ],
});
