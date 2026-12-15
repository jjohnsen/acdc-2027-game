import { defineConfig } from "vite";
import { rpgjs, tiledMapFolderPlugin } from "@rpgjs/vite";
import serverModule from "./src/server";

export default defineConfig({
  // VS Code port forwarding connects to 127.0.0.1. Vite may otherwise listen on ::1 only.
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  plugins: [
    tiledMapFolderPlugin({
      sourceFolder: "./src/tiled",
      publicPath: "/map",
      buildOutputPath: "map", // map ? 
      allowedExtensions: [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"],
    }),
    ...rpgjs({
      server: serverModule,
      devServer: {
        target: "http://127.0.0.1:8787",
        mapIds: ["simplemap", "pallet-town", "oaks-lab", "viridian-city", "viridian-city-mart"],
        tiledBasePaths: ["src/tiled"],
        mapUpdateToken: process.env.RPGJS_MAP_UPDATE_TOKEN,
      },
      entryPoints: {
        rpg: "./src/standalone.ts",
        mmorpg: {
          client: "./src/client.ts",
          server: "./src/server.ts",
        },
      },
    }),
  ],
});
