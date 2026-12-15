# ACDC 2027 Game

An RPGJS game and its Tiled map authoring tools.

## Set up a fresh checkout

1. Install Node.js 22.19 or newer. Run `npm ci` in `acdc-rpgjs-game`.
2. Set up your local worker configuration in `acdc-rpgjs-game/.dev.vars`. For remote map publishing only, set up `.env.publisher` separately. Keep both files out of Git. See the [game setup notes](acdc-rpgjs-game/readme.md).
3. For map editing and preview, install Tiled and follow the [Map Studio workflow](acdc-map-studio/AGENTS.md). On a system where the Tiled executable is not found automatically, set `TILED_EXE` to its path.
4. To use Tiled MCP, run `pnpm install --frozen-lockfile` and `pnpm build` in `acdc-map-studio/utils/tiled-mcp-pro` using the pnpm version declared there. Use the [Codex template](.codex/config.example.toml) to create your local `.codex/config.toml`, replacing both example paths with paths inside your checkout.

In Coder, run these commands in the workspace terminal, not on your local computer. Forward Vite's port 5173 in VS Code to open the preview.

## Shared local preview

Run these from the repository root. On a fresh checkout, first run
`npm --prefix acdc-rpgjs-game run build` to prepare Wrangler's client assets.

| Command | What it does |
| --- | --- |
| `node dev.mjs status` | Check the worker, Vite and map watcher without starting them |
| `node dev.mjs` | Start missing game services and print the preview URL |
| `node dev.mjs maps` | Include the Tiled map watcher for live editing |

Leave the terminal open. **Ctrl+C** stops only the services that invocation
started. If everything is already running, the command prints the URL and
exits. You can also run `node dev.mjs maps` in a second terminal to add just
the watcher to a running game.

The launcher checks Wrangler on 8787 and Vite on 5173. If you chose another port manually, use the URL in that
terminal. An `unverified` result can mean the terminal cannot access the host
network. Check again in the workspace terminal.

Saving a `.css` file updates the page in place. Saving `.ts` or `.ce` files
reloads it. In local development you then return to your last position in that
tab. Open conversations close.

### Test your changes

| Command | What it does |
| --- | --- |
| `npm run check` | Type check and offline tests, about 3 seconds |
| `npm run check:full` | Also test the production build |
| `node play.mjs run` | Replay the scenarios in the running game |
| `node play.mjs "goto oaks-lab" state` | Run your own steps. Without steps it prints the list |

`play.mjs` needs the shared preview and the Playwright CLI. It signs in as
`player`, which replaces any open session for that account.

### Playwright dashboard

Follow the [one-time setup](acdc-rpgjs-game/readme.md#playwright-dashboard),
then run `npm --prefix acdc-rpgjs-game run playwright:show` from the repository
root in a separate terminal. In Coder, forward port `9223` in VS Code and open
the forwarded address to view Playwright sessions.

## Maps

Edit the `.tmj` maps, `.tsj` tilesets, and source images in `acdc-map-studio`. Commit map source changes together with the corresponding runtime exports in `acdc-rpgjs-game/src/tiled`.

The optional [FireRed reference checkout](https://github.com/pret/pokefirered) can live in `acdc-map-studio/reference/`, which Git ignores.

## Resources

* [Play Pokémon FireRed in your browser](https://pokepathtd.app/pokemon-firered-version)
* https://pkmnmap.com/Maps/FireRedLeafGreen/
