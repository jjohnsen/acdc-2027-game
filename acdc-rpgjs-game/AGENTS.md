# RPGJS game workflow

For map and tileset changes, follow the
[Map Studio instructions](../acdc-map-studio/AGENTS.md).

## Character sprites

- Store playable character and NPC sheets under `public/spritesheets/`.
  Use [`jaj.png`](public/spritesheets/jaj.png) as the size, proportion, and
  baseline reference when creating a character from a portrait.
- Use a transparent 96 × 128 PNG with twelve 32 × 32 cells. The rows are
  down, left, right, up. Each row contains a walking step, idle, then the
  opposite walking step. Center each frame and align the feet. When preparing
  larger pixel art for the game, scale with nearest-neighbor and check that
  each cell contains exactly one complete frame.
- Register the image and graphic ID in
  [`src/config/config.client.ts`](src/config/config.client.ts) using
  `Presets.RMSpritesheet(3, 4)`. For a playable account, set `graphic` in
  [`accounts.ts`](src/modules/main/accounts.ts). Keep the account ID,
  display name, and graphic ID independent. For example, `thomas-s` uses
  the graphic `thoms.s`. Use letters, digits, and hyphens for account IDs
  because room synchronization uses dot-separated paths.
- For an NPC, use the registered graphic ID in its `TiledNpc` entry in
  [`server.ts`](src/modules/main/server.ts).
- Verify the PNG loads in the browser, then check idle and all four walking
  directions. For NPCs, walk up to the point and trigger the interaction.

## Local preview

Run `npm run build` from this directory after changing client code or public
assets when testing via Wrangler at [localhost:8787](http://localhost:8787/).
The worker serves `dist/client`. If a new asset URL returns HTML with status
200, reload the local worker's asset list and check the exact URL and MIME
type again. Restarting Wrangler refreshes the list. In the local Linux
workspace, updating the timestamp of `wrangler.jsonc` also triggers reload.
Open a fresh game tab after the assets are available.

For player labels, keep name and team or role in the
[`player-label.ce`](src/modules/main/components/player-label.ce) render layer
above the map. This lets house and tree tiles retain their normal layering
over the character. Check the label while walking past a house using both a
player with a team and a player with only a role.
