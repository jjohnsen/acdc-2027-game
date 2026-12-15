# Game workflow

See the [code structure](readme.md#code-structure) for where things are and the
[development loop](../AGENTS.md#development-loop) for testing.

## Accounts and character graphics

- Set a player's sprite with `graphic` in [`accounts.ts`](src/modules/main/accounts.ts).
  The account ID, display name and graphic ID are independent: `thomas-s` uses
  the graphic `thoms.s`. Use letters, digits and hyphens in account IDs, because
  room synchronization uses dot-separated paths.
- Register sprites in [`sprites.ts`](src/modules/main/sprites.ts) and talking
  portraits in [`portraits.ts`](src/modules/main/portraits.ts). The
  [`character-sprite` skill](../.claude/skills/character-sprite/SKILL.md) covers
  formats, drawing and checks.

## NPCs and spawns

- Add NPCs, signs and warps in the map's file under
  [`src/modules/main/maps/`](src/modules/main/maps/). The name must match the
  Tiled point exactly. `WalkingNpc` takes `x` for horizontal and `y` for
  vertical movement.
- Players and NPCs have 12 × 12 pixel hitboxes, positioned by their top-left
  corner. Center one on a 16 × 16 tile with `(16 * x + 2, 16 * y + 2)`.
- Keep spawns clear of NPCs as well as terrain. An overlap pushes the player
  away on the first tick. Check both ends of a walking NPC's path and that it
  resumes after dialogue.
- Pass coordinates to `changeMap`, not a spawn name. RPGJS resolves a name after
  the first sync, which can leave the client at the wrong position. The login
  position in [`player.ts`](src/modules/main/player.ts) must match `start` in Pallet Town.
- If events appear only after moving or reconnecting, check the published map
  revision and `loadRadius` in [`src/server.ts`](src/server.ts). Pallet Town's
  spawn is in the fourth row of 16-tile chunks, so the radius is 3.

## Player labels

[`player-label.ce`](src/modules/main/components/player-label.ce) draws name and
team or role above the map, while houses and trees still cover the character.
After changing it, walk past a house with a player in a team and one without.

## Browser checks beyond `play.mjs`

Use `playwright-cli` with your own session name and close it afterwards. The game
is a canvas, so snapshots show only HTML such as menus and buttons.

```bash
playwright-cli -s=acdc-test open http://localhost:5173 --browser=chromium
playwright-cli -s=acdc-test screenshot --filename=/tmp/acdc-test.png
playwright-cli -s=acdc-test close
```

Hold keys for at least 200 ms. The game misses shorter presses in this browser.

If the user wants to watch, reuse the dashboard on port 9223 or start it with
`npm run playwright:show` in `acdc-rpgjs-game/`. Keep its flags unchanged for port forwarding.

If a new asset returns HTML on port 8787, the client build is older than the
asset. Use port 5173.
