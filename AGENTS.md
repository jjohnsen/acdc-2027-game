# Development loop

Use the cheapest check that can prove the change. Run both from the repo root.

1. `npm run -s check` after every change. Type check and offline tests, about
   3 seconds, no services needed. Passing checks print one line each.
2. `node play.mjs <steps>` for behavior in the running game. It prints map,
   position, quest progress and dialogue as text, so take a screenshot only to
   judge how something looks.

   ```bash
   node play.mjs "quest oaks-deployment collected" "goto oaks-lab" "near LOCALID_OAKS_LAB_PROF_OAK" talk
   ```

   Jump with `goto` and `near` instead of walking. Run `node play.mjs` for all steps.
3. `node play.mjs run` before finishing gameplay work. It replays
   `acdc-rpgjs-game/scenarios/*.txt` in about 25 seconds. Add a short scenario
   for a new quest or a fixed gameplay bug.

Failures print the step and save a screenshot in `test-screenshots/`. Each run
plays as `player` and changes that account's local progress. Use
`--as=<account>` when another person or agent is using it. Use `--keep` to
continue in the same browser, then close it with
`playwright-cli -s=play-<account> close`.

# Shared local preview

- For browser checks, run `node dev.mjs status` from the repo root in the
  host environment. If sandbox networking hides listeners, retry on the host.
  Treat `unverified` and `occupied` as reasons to investigate before starting.
- Reuse the running preview. Check for custom Vite ports in existing terminals.
  Avoid starting services for tests that run offline. Respect requests to
  leave servers stopped.
- For anything `play.mjs` cannot do, follow the [Playwright CLI workflow](acdc-rpgjs-game/AGENTS.md#playwright-cli).
  Reuse the dashboard at `127.0.0.1:9223` if already running. For VS Code
  port forwarding, always start it with `playwright-cli show --port=9223 --host 127.0.0.1`.
- When a live check needs missing services, run `node dev.mjs` in a foreground
  terminal. Use `node dev.mjs maps` for live map editing. Avoid parallel
  launchers, fallback ports and `--bypass-lock`.
- When done, Ctrl+C your own launcher and recheck status. Leave pre-existing
  services running unless the user asks to stop them. Report any service
  intentionally left running and its URL.

# Map Making

- Read [`acdc-map-studio/AGENTS.md`](acdc-map-studio/AGENTS.md) for the full map workflow and RPGJS conventions.
- For FireRed outdoor maps, use the [source importer](acdc-map-studio/AGENTS.md#import-a-firered-map). From the repo root run `npm --prefix acdc-map-studio run import:firered -- ViridianCity`. The importer reads the optional local source directly. No ROM or compiler is needed.
- Edit source maps, tilesets, and images under `acdc-map-studio/`. The TMX/TSX copies in `acdc-rpgjs-game/src/tiled/` are generated; do not edit them by hand.
- For Tiled MCP edits, use Studio-relative paths, read capabilities and current revisions, preview changes, then apply the pinned change set. Validate with `tiled_validate` and `tiled_render_preview`.
- Run `npm --prefix acdc-map-studio run export` to validate and sync source assets into the game. Run `pnpm --dir acdc-rpgjs-game exec node --test test/tiled-collision.test.mjs` for Pallet Town collision and spawn coverage.
- Register new map IDs and assets in `acdc-map-studio/maps.config.json`, `acdc-rpgjs-game/vite.config.ts`, and `acdc-rpgjs-game/src/modules/main/server.ts`.

For spritesheets, character accounts, NPC graphics, and browser checks, see
[`acdc-rpgjs-game/AGENTS.md`](acdc-rpgjs-game/AGENTS.md).
For playable hero artwork, follow the [hero sprite guide](acdc-rpgjs-game/hero-grafikk.md).

## Pallet Town Collision

`Foreground Collision` is a red editor overlay at 50% opacity. It mirrors the collidable cells in `Foreground`, with 66 in town and 62 on Route 1. Keep the two layers synchronized when changing blocking tiles. `Water Collision` uses the same setup for the 12 ocean tiles. The exporter swaps both overlays to a transparent tile in the same atlas.
