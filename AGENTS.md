# Map Making

- Read [`acdc-map-studio/AGENTS.md`](acdc-map-studio/AGENTS.md) for the full map workflow and RPGJS conventions.
- Edit source maps, tilesets, and images under `acdc-map-studio/`. The TMX/TSX copies in `acdc-rpgjs-game/src/tiled/` are generated; do not edit them by hand.
- For Tiled MCP edits, use Studio-relative paths, read capabilities and current revisions, preview changes, then apply the pinned change set. Validate with `tiled_validate` and `tiled_render_preview`.
- Run `npm --prefix acdc-map-studio run export` to validate and sync source assets into the game. Run `pnpm --dir acdc-rpgjs-game exec node --test test/tiled-collision.test.mjs` for Pallet Town collision and spawn coverage.
- Register new map IDs and assets in `acdc-map-studio/maps.config.json`, `acdc-rpgjs-game/vite.config.ts`, and `acdc-rpgjs-game/src/modules/main/server.ts`.

For spritesheets, character accounts, NPC graphics, and browser checks, see
[`acdc-rpgjs-game/AGENTS.md`](acdc-rpgjs-game/AGENTS.md).

## Pallet Town Collision

`Foreground Collision` is a red editor overlay at 50% opacity. It mirrors the collidable cells in `Foreground`, with 66 in town and 62 on Route 1. Keep the two layers synchronized when changing blocking tiles. `Water Collision` uses the same setup for the 12 ocean tiles. The exporter swaps both overlays to a transparent tile in the same atlas.
