# Map Studio to RPGJS

Edit the JSON sources here. Tiled and the registered Tiled MCP server share
`maps/<id>.tmj`, `tilesets/<name>.tsj` and `assets/<name>.png`. The watcher
owns **only** the configured TMX, TSX and PNG copies in
`../acdc-rpgjs-game/src/tiled/`. Never edit those copies by hand. The XML
files beside Studio sources are old exports and are not inputs.

Run `npm` commands in this guide from `acdc-map-studio/`.

## Import a FireRed map

Place the [FireRed source checkout](https://github.com/pret/pokefirered) under
`reference/pokefirered/`. This directory is ignored by Git.
The importer reads the original files in `data/maps/`, `data/layouts/` and
`data/tilesets/`. It needs no ROM, ARM toolchain, compiled graphics or npm
dependencies. The separate export step still needs Tiled and the game dependencies.

Use the exact folder name from `reference/pokefirered/data/maps/`. Save any open
Tiled edits first.

```bash
npm run import:firered -- ViridianCity
```

This creates `maps/viridian-city.tmj`, `tilesets/viridian-city.tsj` and
`assets/viridian-city.png` and registers them in `maps.config.json`.
An unchanged import prints `Up to date` and leaves the files untouched.
Reload changed assets in Tiled after importing.

| Command | Effect |
|---|---|
| `npm run import:firered -- ViridianCity --check` | List pending changes without writing files. |
| `npm run import:firered -- ViridianCity --out /tmp/city-preview` | Generate a separate Studio tree for comparison. |
| `npm run import:firered -- ViridianCity --replace` | Regenerate changed terrain, collision, atlas and tileset metadata. Preserve the existing Events layer. |

Existing assets that differ are protected by default. Review the preview before
using `--replace` because it overwrites custom tile edits. A map with different
dimensions or layer structure must be imported separately using `--out`.
In particular, keep the combined Pallet Town and Route 1 map intact.

The importer supports Mart interiors and layouts using `gTileset_General`, including `Route2`,
`ViridianForest` and `PewterCity`. It reads indexed 4-bit PNG sheets, external
palettes, metatile layers, collision flags and elevation. Elevation 1 blocks walking.
It includes the General flower animation. Other animated tiles use their static art.

Fresh Viridian City imports recreate the named ACDC events, Route 1 exits and Mart door.
Run `npm run import:firered -- ViridianCity_Mart` for The Cloud Marketplace.
Its counter and terminal have separate action points. The three product shelves
are accessible from the left aisle. All three exit tiles return to `MartReturn`.
Other fresh imports create a provisional `start` point and markers for source
objects, warps, signs and triggers. Check the spawn and review destinations.
FireRed scripts and neighboring map connections require separate game logic.
For new IDs, follow [Add a map](#add-a-map).

Then sync with `npm run export` and test with `npm run -s check` from the repo root.
The reference-dependent tests skip when the local checkout is absent.

## Tools

The exporter finds Tiled on PATH, in `C:\Program Files\Tiled` or in
`utils/tiled/`. Set `TILED_EXE` to override it. It also uses the map parser from
the game's dependencies. Studio needs no separate npm install.

Before planning an MCP edit, confirm that `tiled_get_capabilities` responds. If it
is missing, check the MCP config and that `utils/tiled-mcp-pro` is built, then
restart the client.

For live editing, start `node dev.mjs maps` from the repo root and follow the
[shared preview rules](../AGENTS.md#shared-local-preview).

## Edit, sync, play

1. **Use one writer at a time.** Save pending Tiled edits before asking MCP
   to edit. After an MCP apply, reload the changed map and tilesets in Tiled
   before saving again. Never discard unsaved work.
2. **Edit the source.** In Tiled, save with Ctrl+S. For agent edits, use the
   registered Tiled MCP tools with Studio-relative paths. Read capabilities
   and the map summary, preview with current revision and dependency pins,
   then apply the approved change set. Re-read before each new plan. On a
   conflict or uncertain write, inspect the saved state before retrying.
   Verify with `tiled_validate` and `tiled_render_preview` at scale 2.
3. **Check the terminals.** The watcher waits 300 ms after saves, stages and
   checks the configured files, then replaces changed images, TSX and TMX
   in that order. A failed conversion leaves the previous game files in place.
   Correct the source and save again. After a change, look for Vite's
   `maps republished` message. No changes means no republish.
4. **Check it in the game** on port 5173. Jump there with `play.mjs`, or walk with
   the arrow keys. Press `M` to show collisions and markers. Check the sprite,
   foreground, walkable paths and blocked edges. Refresh if the old map still shows.

For a one-off run use `npm run validate` (dry run) or `npm run export` (sync).
Then run `npm run -s check` from the repo root. It covers conversion, watcher
recovery, hitboxes and spawns.

When a collision change passes tests but fails in a running room, check the
published map revision and exercise movement against the affected boundary.
RPGJS's map view returns a visual packet without physics hitboxes.
CanvasEngine caches tileset metadata by name, so the exporter adds a content
hash to the TSX name. Keep that versioned name when publishing.

## RPGJS map conventions

Use finite orthogonal maps, top-level layers, external atlas TSJs and PNGs.
Pallet Town uses 16 x 16 pixel tiles. Keep coordinates in original map pixels.
Zoom belongs to the game viewport. Use the following layer order.

| Layer | Type | Purpose |
| --- | --- | --- |
| Ground | Tile | Required base terrain |
| Terrain, Buildings, Details, Decorations | Tile | Optional paths, structures and props below actors |
| Events | Object | Required actor layer. Keep opacity above zero. Export makes it visible so RPGJS draws the player |
| Foreground | Tile | Canopies and other art above actors |

- Separate overlapping artwork into foreground tiles. Keep walkable ground beneath and collision on solid bases.

Keep NPC, Warp, Trigger, Sign and Spawn markers as named points on Events.
Mark destinations and IDs with custom properties. Use the exact point name
in the map's file under
[`src/modules/main/maps/`](../acdc-rpgjs-game/src/modules/main/maps/).
Login uses the coordinates of Pallet Town's `start` point. If you move it, update
`startPosition` in `player.ts`. When resizing, check the
preview for cropped cells and moved point objects, then verify entry and
nearby warps and interactions in the exported map.

## Extending Pallet Town

Route 1 and town share `maps/pallet-town.tmj`. The current map is 36 × 60
tiles with six forest columns on each side. For zero-based reference tiles,
add 6 to x in both areas. Add 40 to y in town only. For example, the Route 1
sign at (9, 31) lands on tile (15, 31), centered at pixel (248, 504).
Check `data/maps/<area>/map.json` in the optional reference for objects,
signs and triggers. Check `scripts.inc` for rewards and conditions.

- Preview `resizeMap` by itself. Its offset moves existing tiles and objects
  together. Check for cropped cells and out-of-bounds objects before applying.
- With the current MCP tools, create named points first, then use the returned
  object IDs in a fresh `updateObject` preview with `patch.properties.set`.
  Adding a new entry to a TSJ's `tiles` array takes its own change set.
- If a scale-2 preview exceeds the image limits, render smaller regions.
  Include the join in one region and hide collision overlays to inspect artwork.
- After export, check reachability across the join and verify
  [NPCs and spawns](../acdc-rpgjs-game/AGENTS.md#npcs-and-spawns).

## Animated tiles

Keep the base tile ID used on the map and set its animation in the external
TSJ. In the current CanvasEngine renderer, lay the animation frames in
consecutive atlas cells on one horizontal row. It advances through the atlas
using the horizontal offset between the first two frames. Use free slots and
keep neighboring tiles and existing frame IDs intact.

After export, check the TSX frame list and watch the animation in the running
game. A still Tiled preview verifies placement and texture, while the browser
shows whether the frames play correctly.

## Tile collisions

Use [RPGJS tile collision](https://v5.rpgjs.dev/tiled#automatic-collision-detection).
In Tiled, edit the **external tileset**, select a blocking tile, add a Boolean
custom property named `collision`, check it and save the TSJ. In MCP use
`tiled_update_tile` with `type: "bool"` and `value: true`. Leave walkable tiles
unset or false. Save the tileset as well as the map when both change.

The installed engine reads the top occupied tile at each height level. Check
overlays and other uses of the tile before flagging it. Use a distinct tile
when identical artwork must be walkable in one place and solid in another.
Pallet Town's `Foreground Collision` layer is a visible red editor overlay at
50% opacity. Its red tile uses `runtimeTile` to select a transparent tile in
the same atlas during export. Both tiles have `collision: true` and tile
`z: 1`. The overlay mirrors 66 blocking Foreground cells in town and 62 on Route 1. The
layer's `z: -1` keeps those blockers at ground height.
Keep it synchronized when changing Foreground collision. Keep the spawn clear
and play-test both sides of a boundary.

`Water Collision` uses the same overlay tile and ground-height setting for
the 12 ocean tiles in southern Pallet Town.
`Forest Collision` blocks the wooded strips to the west and east of town and Route 1.
When comparing with the optional FireRed reference, check both the static
collision bits and elevation or terrain behavior. In FireRed, the elevation
of the 12 ocean tiles stops ordinary walking. Compare RPGJS hitboxes at
ground height against both rules.

## Add a map

Use flat filenames with letters, digits, hyphens or underscores. Register map
and tileset basenames without extensions and PNG names with extensions in
`maps.config.json`. Only list outputs intended to be managed by Studio.
Register the same map ID in `devServer.mapIds` in the game's `vite.config.ts`.
Add its events file to `src/modules/main/maps/index.ts`. Set tile collision flags and add a
reachable warp or development spawn in the game. Removing an entry stops
syncing it and leaves existing game files alone.
