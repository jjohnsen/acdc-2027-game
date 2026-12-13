# ACDC 2027 Game

An RPGJS game and its Tiled map authoring tools.

## Set up a fresh checkout

1. Install Node.js 22.19 or newer. Run `npm ci` in `acdc-rpgjs-game`.
2. Set up your local worker configuration in `acdc-rpgjs-game/.dev.vars`. For remote map publishing only, set up `.env.publisher` separately. Keep both files out of Git. See the [game setup notes](acdc-rpgjs-game/readme.md).
3. For map editing and preview, install Tiled and follow the [Map Studio workflow](acdc-map-studio/AGENTS.md). On a system where the Tiled executable is not found automatically, set `TILED_EXE` to its path.
4. To use Tiled MCP, run `pnpm install --frozen-lockfile` and `pnpm build` in `acdc-map-studio/utils/tiled-mcp-pro` using the pnpm version declared there. Use the [Codex template](.codex/config.example.toml) to create your local `.codex/config.toml`, replacing both example paths with paths inside your checkout.

In Coder, run these commands in the workspace terminal, not on your local computer. Forward Vite's port 5173 in VS Code to open the preview.

## Maps

Edit the `.tmj` maps, `.tsj` tilesets, and source images in `acdc-map-studio`. Commit map source changes together with the corresponding runtime exports in `acdc-rpgjs-game/src/tiled`.

The optional [FireRed reference checkout](https://github.com/pret/pokefirered) can live in `acdc-map-studio/reference/`, which Git ignores.

## Resources

[Play Pokémon FireRed in your browser](https://pokepathtd.app/pokemon-firered-version)
