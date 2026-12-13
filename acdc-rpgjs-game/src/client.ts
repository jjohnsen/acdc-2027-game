import { startGame, provideMmorpg } from "@rpgjs/client";
import { accountQuery, provideAccount, signOut } from "@rpgjs/account/client";
import configClient from "./config/config.client";
import { TextureSource } from 'pixi.js'

import "@rpgjs/ui-css/index.css";

const logoutButton = document.createElement("button");
logoutButton.textContent = "Logout";
logoutButton.style.cssText ="position:fixed;top:10px;right:10px;z-index:9999";
logoutButton.onclick = () => {
  signOut();
  window.location.reload();
};
document.body.appendChild(logoutButton);

TextureSource.defaultOptions.scaleMode = 'nearest'

startGame({
  providers: [
    provideAccount({
      client: {
        allowSignUp: false,
        storageKey: "acdc-quest-account",
        signIn: async (credentials) => {
          console.log("Sign-in:", credentials);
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
