import { defineConfig } from "vite";
import { rpgjs, tiledMapFolderPlugin } from "@rpgjs/vite";
import { maps } from "./src/modules/main/maps";
import serverModule from "./src/server";

export default defineConfig({
  // VS Code port forwarding connects to 127.0.0.1. Vite may otherwise listen on ::1 only.
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  plugins: [
    tiledMapFolderPlugin({
      sourceFolder: "./src/tiled",
      publicPath: "/map",
      buildOutputPath: "map",
      allowedExtensions: [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"],
    }),
    ...rpgjs({
      server: serverModule,
      devServer: {
        target: "http://127.0.0.1:8787",
        mapIds: maps.map(map => map.id),
        tiledBasePaths: ["src/tiled"],
        mapUpdateToken: process.env.RPGJS_MAP_UPDATE_TOKEN,
      },
      entryPoints: {
        mmorpg: {
          client: "./src/client.ts",
          server: "./src/server.ts",
        },
      },
    }),
  ],
});
