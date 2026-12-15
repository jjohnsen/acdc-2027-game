# ACDC 2027 Game

A Pokémon-style multiplayer game for the Arctic Cloud Developer Challenge, built
with [RPGJS 5](https://v5.rpgjs.dev) and [Tiled](https://www.mapeditor.org).

## Set up

You need Node.js 22.19 or newer. In Coder, use the workspace terminal.

```bash
npm ci --prefix acdc-rpgjs-game
echo "RPGJS_MAP_UPDATE_TOKEN=any-local-value" > acdc-rpgjs-game/.dev.vars
npm --prefix acdc-rpgjs-game run build
```

Optional:

- **Scripted play tests:** run `npm install -g @playwright/cli@latest` and
  `playwright-cli install-browser chromium`. If Ubuntu 24.04 lacks libraries, run
  `sudo apt-get install -y libasound2t64 libgbm1`.
- **Map editing:** install [Tiled 1.12.2](https://github.com/mapeditor/tiled/releases/tag/v1.12.2).
  Ubuntu's `apt` version is too old. Set `TILED_EXE` if it isn't found.
- **Map editing by agents:** run `pnpm install --frozen-lockfile` and `pnpm build` in
  `acdc-map-studio/utils/tiled-mcp-pro`. Claude Code reads `.mcp.json` when you open
  the repo root. For Codex, copy [the template](.codex/config.example.toml) to
  `.codex/config.toml` and set the paths.
- **Tiled rendering and export for agents (optional):** put `tiled` and `tmxrasterizer`
  from Tiled 1.12.2 in `acdc-map-studio/utils/tiled/`. Without a display, they need
  wrapper scripts that use `xvfb-run`. All other map tools work without them.

## Run

| Command | What it does |
| --- | --- |
| `node scripts/dev.mjs` | Start the game on http://localhost:5173 |
| `node scripts/dev.mjs maps` | Also update the game when you save in Tiled |
| `node scripts/dev.mjs status` | Show what is running |

Forward port 5173 in VS Code. **Ctrl+C** stops only what that terminal started.

Sign in with an ID from [`accounts.ts`](acdc-rpgjs-game/src/modules/main/accounts.ts),
such as `player`, and any password. Use one account per person, since a second
login on the same map ends the first.

Changes show up when you save. Code changes reload the page and return you to
your last position. Styles update in place.

| Key | Action |
| --- | --- |
| Arrow keys | Move |
| Space | Talk and confirm |
| Escape | Menu or back |
| C | Change sprite |
| M | Cycle markers, collisions, both, off |
| N | Edit quest progress |

## Test

| Command | What it does |
| --- | --- |
| `npm run check` | Type check and offline tests, 3 seconds |
| `npm run check:full` | Also test the production build |
| `node scripts/play.mjs run` | Replay the scenarios in the running game |
| `node scripts/play.mjs` | List the steps for your own tests |

To watch test browsers, run `npm --prefix acdc-rpgjs-game run playwright:show` and
forward port 9223.

## Deploy

Run these in `acdc-rpgjs-game`. Finish the security tasks in [todo.md](todo.md) first.

```bash
npx wrangler secret put RPGJS_MAP_UPDATE_TOKEN   # first time only
npm run deploy:dry-run
npm run deploy
```

To publish maps, set `RPGJS_PUBLISH_TARGET`, `RPGJS_MAP_UPDATE_TOKEN` and
`RPGJS_MAP_IDS` (comma-separated) in `.env.publisher` and run `npm run publish:maps`.

## More

[World lore](LORE.md) · [FireRed maps](https://pkmnmap.com/Maps/FireRedLeafGreen/) ·
[FireRed in the browser](https://pokepathtd.app/pokemon-firered-version) ·
Sample graphics by [Pipoya](https://pipoya.itch.io)
