# ACDC 2027 Game

RPGJS 5 game in `acdc-rpgjs-game/`, Tiled map sources in `acdc-map-studio/`.
Run commands from the repo root. Setup, controls and deployment are in
[README.md](README.md). Use the `character-sprite` skill
(`.claude/skills/character-sprite/SKILL.md`) for character art and the
`game-dialogue` skill (`.claude/skills/game-dialogue/SKILL.md`) for any text
players read. Use the `game-audio` skill (`.claude/skills/game-audio/SKILL.md`) for
sounds and music. Follow [design/README.md](design/README.md) for UI, colors, logos
and event art.

## Test

1. `npm run -s check` after every change: types and offline tests, 3 seconds.
   Tests are in `acdc-rpgjs-game/test/`: `game/` for code, `maps/` for exported
   maps and `build/` for the production build. Reuse the fakes in `helpers/`.
2. `node scripts/play.mjs "goto oaks-lab" "near LOCALID_OAKS_LAB_PROF_OAK" talk` for
   behavior in the running game. Run it without steps for the full list. Output
   is text, so use `shot` only to judge looks.
3. `node scripts/play.mjs run` before finishing gameplay work. Add a scenario in
   `acdc-rpgjs-game/scenarios/` for new quests and fixed gameplay bugs.

`play.mjs` takes over the `player` account and changes its progress. Pass
`--as=<account>` if someone else is using it.

For other browser checks, use `playwright-cli` with your own session name. The
game is a canvas, so snapshots show only HTML. Hold keys for 200 ms or the game
misses them.

## Shared preview

People and agents share one running game and one checkout.

- Check `node scripts/dev.mjs status` first and reuse what runs. Start `node scripts/dev.mjs` only
  if it is offline, and stop only what you started. No other ports or parallel launchers.
- Test on port 5173. It serves client and server changes without a build. Port
  8787 serves the last client build.
- Ask before `npm run build` while the preview runs. It replaces files Wrangler
  is serving and can stop it.

## Game code

- Pass coordinates to `changeMap`, never a spawn name. RPGJS resolves names after
  the first sync, which can leave the client at the wrong position.
- Event names in `src/modules/main/maps/` must match the Tiled point names.
- Hitboxes are 12 × 12 from the top-left corner. Center one on a tile with
  `(16 * x + 2, 16 * y + 2)`. A spawn that overlaps an NPC pushes the player away.
- Account IDs allow only letters, digits and hyphens, because room sync uses
  dot-separated paths. Graphic IDs may differ: `thomas-s` uses `thoms.s`.
- If events appear only after moving, check `loadRadius` in `src/server.ts`. The
  first sync can run before the spawn position is set. Radius 3 covers Pallet
  Town's start in the fourth row of 16-tile chunks.

## Maps

Use the `map-studio` skill (`.claude/skills/map-studio/SKILL.md`) for maps,
tilesets, collisions and FireRed imports. Never edit `acdc-rpgjs-game/src/tiled/`
by hand. It is generated from `acdc-map-studio/`.
