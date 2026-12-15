# ACDC 2027 Game

An RPGJS game and its Tiled map authoring tools.

## Set up a fresh checkout

You need Node.js 22.19 or newer. In Coder, run everything in the workspace
terminal, not on your own computer.

1. Run `npm ci` in `acdc-rpgjs-game`.
2. Create `acdc-rpgjs-game/.dev.vars` with a token of your choice. Vite uses it
   to send maps to the local worker. Git ignores the file.

   ```bash
   RPGJS_MAP_UPDATE_TOKEN=any-local-value
   ```

3. Run `npm --prefix acdc-rpgjs-game run build` once to prepare the files Wrangler serves.
4. To run `play.mjs`, [install the Playwright CLI](acdc-rpgjs-game/readme.md#playwright-cli).
5. To edit maps, install [Tiled](https://www.mapeditor.org). Set `TILED_EXE` if it isn't found automatically.
6. To let agents edit maps, run `pnpm install --frozen-lockfile` and `pnpm build`
   in `acdc-map-studio/utils/tiled-mcp-pro`. For Codex, copy the
   [template](.codex/config.example.toml) to `.codex/config.toml` and set both paths.

## Run the game

Run `node dev.mjs` from the repository root and open http://localhost:5173. In
VS Code, forward port 5173 first.

| Command | What it does |
| --- | --- |
| `node dev.mjs` | Start the missing game services |
| `node dev.mjs maps` | Also sync saved Tiled maps to the game |
| `node dev.mjs status` | Show what is running without starting anything |

Leave the terminal open. **Ctrl+C** stops only what that command started. If
everything is already running, it prints the URL and exits.

Sign in with an ID from [`accounts.ts`](acdc-rpgjs-game/src/modules/main/accounts.ts),
such as `player`, and any password. Signing in again with the same account ends
the first session.

Saving a `.css` file updates the page in place. Saving `.ts` or `.ce` files
reloads it and returns you to your last position. Open conversations close.

## Test your changes

| Command | What it does |
| --- | --- |
| `npm run check` | Type check and offline tests, about 3 seconds |
| `npm run check:full` | Also test the production build |
| `node play.mjs run` | Replay the scenarios in the running game |
| `node play.mjs "goto oaks-lab" state` | Run your own steps. Without steps it prints the list |

`play.mjs` signs in as `player` unless you add `--as=<account>`.

## Learn more

- [Game guide](acdc-rpgjs-game/readme.md): controls, code structure and deployment
- [Map Studio guide](acdc-map-studio/AGENTS.md): edit, import and add maps
- [World lore](LORE.md) and [open tasks](todo.md)
- [FireRed map reference](https://pkmnmap.com/Maps/FireRedLeafGreen/) and
  [FireRed in the browser](https://pokepathtd.app/pokemon-firered-version)
