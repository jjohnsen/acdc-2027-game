# Game guide

Built with [RPGJS 5](https://v5.rpgjs.dev). See the [main README](../README.md)
for setup, running and testing. Run the commands below from `acdc-rpgjs-game/`.

## Controls

| Key | Action |
| --- | --- |
| Arrow keys | Move |
| Space | Talk, inspect and confirm |
| Escape | Open the start menu or go back |
| C | Change player sprite |
| M | Show map collisions and markers |
| N | Show and edit quest progress |

M and N are debugging tools that still need [access checks](../todo.md).

## Code structure

| Path | Contents |
| --- | --- |
| `src/client.ts` | Account login and client start |
| `src/modules/main/server.ts` | `auth()` checks the account for each room connection |
| `src/modules/main/player.ts` | Player hooks: account data, start position, labels, key actions |
| `src/modules/main/maps/` | NPCs, signs and warps for each map |
| `src/modules/main/event.ts` | Helpers such as `TiledNpc`, `WalkingNpc`, `Sign` and `Warp` |
| `src/modules/main/quests/` | Quest stages and dialogue |
| `src/modules/main/components/` | Menus, HUD and other UI |
| `src/entries/` | Cloudflare worker, progress storage and map publishing |
| `src/dev/` | Development tools for `play.mjs`, left out of production |

Login runs `auth()` → `onAuthSuccess()` → `onConnected()` → `onJoinMap()`.
Changing map connects to a new room, so it runs `onLeaveMap()` → `auth()` →
`onAuthSuccess()` → `onJoinMap()`.

Starter and quest progress are stored per account in the `PLAYER_PROGRESS`
Durable Object. Other player state isn't stored per account yet. The
browser-only `src/standalone.ts` has no such storage and can't start the quest.

## Playwright CLI

`play.mjs` and other browser checks need it. Install it once:

```bash
npm install -g @playwright/cli@latest
playwright-cli install-browser chromium
```

On Ubuntu 24.04, also install these libraries if Chromium reports them missing:

```bash
sudo apt-get update && sudo apt-get install -y libasound2t64 libgbm1
```

To watch browser sessions live, run `npm run playwright:show` in a separate
terminal and forward port 9223 in VS Code.

## Deploy

```bash
npx wrangler secret put RPGJS_MAP_UPDATE_TOKEN   # first time only
npm run deploy:dry-run
npm run deploy
```

Wrangler applies the Durable Object migrations in `wrangler.jsonc`.

To publish maps to a deployed worker, set `RPGJS_PUBLISH_TARGET`,
`RPGJS_MAP_UPDATE_TOKEN` and `RPGJS_MAP_IDS` (comma-separated) in
`.env.publisher`, then run `npm run publish:maps`.

## Credits

Sample graphics by [Pipoya](https://pipoya.itch.io).
