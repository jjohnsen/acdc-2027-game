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
- For an NPC, use the registered graphic ID in `TiledNpc` or `WalkingNpc` in
  [`server.ts`](src/modules/main/server.ts). Match the Tiled point name exactly.
  `WalkingNpc` uses `x` for horizontal movement and `y` for vertical movement.
- Verify the PNG loads in the browser, then check idle and all four walking
  directions. For NPCs, walk up to the point and trigger the interaction.

## Spawn and NPC visibility

The player and current NPCs use 12 × 12 pixel hitboxes. RPGJS treats their
positions as the top-left corner. To center an NPC on a 16 × 16 tile, use
`(16 * x + 2, 16 * y + 2)` in map pixels. Check the spawn against NPCs as
well as terrain. An overlap can push the player off `start` on the first tick.
Check both ends of a walking NPC's path and verify it resumes after dialogue.

After expanding a map, check a fresh login **before moving**. Compare the
first settled player position with `start` and check nearby NPCs and signs
in the room's `sync` messages. RPGJS can send the first chunks before it
teleports the player to the named spawn. If events appear only after moving
or reconnecting, check the published revision and the streaming window in
[`src/server.ts`](src/server.ts). With 16-tile chunks, Pallet Town's spawn
is in the fourth row, which is why the current `loadRadius` is 3.

## Local preview

Check existing worker and Vite processes before starting another preview.
Track the processes you launch so you can stop them separately from the
user's servers.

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
