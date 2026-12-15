---
name: map-studio
description: Edit, add, import or debug maps for the ACDC RPGJS game. Use for anything involving Tiled, .tmj, .tsj, .tmx or .tsx files, tilesets, collisions, blocked or walkable tiles, spawn points, warps, map markers, animated tiles or FireRed map imports, even for requests like "make the town bigger", "I can walk through the house" or "add a new city".
---

# Map Studio

Edit `.tmj`, `.tsj` and PNG sources in `acdc-map-studio/`, with Tiled or the Tiled
MCP server. Run commands from the repo root.

```bash
npm --prefix acdc-map-studio run export   # validate and generate acdc-rpgjs-game/src/tiled/
npm run -s check                          # includes hitbox, spawn and reachability tests
node scripts/play.mjs "goto <map> <x> <y>" "walk up 2" "press m" "press m" "shot collisions"
```

`M` cycles through markers, collisions, both and off.

`node scripts/dev.mjs maps` exports on save. Only one writer at a time: ask the user to save
in Tiled before you edit and to reload afterwards.

## Rules

- **Layers:** `Events` is required and holds all named points. `Foreground` draws
  above actors. Everything else draws below.
- **Events:** point names must match `acdc-rpgjs-game/src/modules/main/maps/<map>.ts`.
- **Collision:** set the Boolean `collision` on tiles in the tileset. The engine reads
  the top tile at each height, so check overlays and other uses of the tile. Use a
  separate tile if the same art must be walkable elsewhere.
- **Tall grass:** set the Boolean `tallGrass` on tiles where wild Pokémon appear. They
  are listed in `acdc-rpgjs-game/src/modules/main/battle/data.ts`. Get their pictures with
  `node acdc-map-studio/scripts/import-battle-art.mjs pidgey/front`, and add their cries
  with the `game-audio` skill.
- **Animated tiles:** place the frames side by side in one atlas row. The renderer
  ignores other positions.
- **New map:** add it to `maps.config.json`, `devServer.mapIds` in `vite.config.ts`
  and `src/modules/main/maps/index.ts`, then connect a warp.
- **MCP:** create named points first, then set their properties in a second preview.

## Pallet Town

- Town and Route 1 share one map. To convert FireRed coordinates, add 6 to x, and
  in town add 40 to y. Never reimport it.
- `Foreground Collision` (red) must mirror the blocking cells in `Foreground`.
  `Water Collision` and `Forest Collision` block on their own. Export swaps the red
  tile for a transparent one.
- If `start` moves, update `startPosition` in `acdc-rpgjs-game/src/modules/main/player.ts`.

## Import from FireRed

Put the [source](https://github.com/pret/pokefirered) in
`acdc-map-studio/reference/pokefirered/`. Use the folder name from its `data/maps/`.

```bash
npm --prefix acdc-map-studio run import:firered -- ViridianCity --check
```

`--check` only lists changes. `--out <dir>` writes a separate copy. `--replace`
overwrites custom tile edits but keeps `Events`. Only Mart interiors and layouts
with `gTileset_General` work. Scripts and map connections need game code.
