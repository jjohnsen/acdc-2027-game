---
name: character-sprite
description: Create, edit or check character art for the ACDC RPGJS game from a description or a portrait photo. Covers walking spritesheets for heroes and NPCs, talking portraits for dialogue (three mouth frames) and full-figure pictures for trainer cards and battles, plus registration and a check in the running game. Use this skill whenever someone wants a new character, hero, NPC look, avatar, skin, walking animation, sprite, spritesheet or "sprite map", dialogue face, talking picture, close-up or full-body picture, or wants to fix or inspect a PNG in public/spritesheets, public/portraits or public/figures, even if they only say something like "make me a security guard for the game".
---

# Character art

Create an original character as PNGs that the game can use directly. Draw it in
one character file and let the scripts turn that into pixels. This keeps the
images consistent and makes later edits small.

| Kind       | PNG size | Contents                                        | Location in `acdc-rpgjs-game/public/` |
| ---------- | -------- | ----------------------------------------------- | ------------------------------------- |
| `sheet`    | 96 × 128 | Walking frames for the map                      | `spritesheets/<id>.png`               |
| `portrait` | 192 × 64 | Head and shoulders, mouth closed, half, open    | `portraits/<id>.png`                  |
| `figure`   | 64 × 96  | Full figure, standing                           | `figures/<id>.png`                    |

Make the kinds the user asks for. For a new character with no kind given, make
the sheet. Use the same ID for all three.

Run all commands from the repository root. They need Node 22.19 or newer.

```bash
SKILL=.claude/skills/character-sprite
```

## Walking sheet format

The background is transparent and there are twelve 32 × 32 cells.

| Row | View                    | Column 1 | Column 2 | Column 3 |
| --- | ----------------------- | -------- | -------- | -------- |
| 1   | Down, facing the player | Step A   | Idle     | Step B   |
| 2   | Left                    | Step A   | Idle     | Step B   |
| 3   | Right                   | Step A   | Idle     | Step B   |
| 4   | Up, seen from behind    | Step A   | Idle     | Step B   |

## 1. Design the character

Look at `it-consultant.png` and `hero.png` in `acdc-rpgjs-game/public/spritesheets/`
for proportions. The head takes up over half the height.

Pick two or three features that stay readable at 32 pixels, such as hair shape,
glasses, jacket color or one large accessory. Finer details disappear in the game.
Use about 15 bright colors: a dark outline, two or three shades each for hair and
clothing, two for skin, and one strong accent.

Make it an original design. If the user asks for a character from an existing
game or series, offer an original one with a similar role or mood.

If the user gave a portrait, use its hair, glasses, clothing and colors. Choose
sensible defaults for anything unspecified and mention them when you deliver.

## 2. Draw it

Copy `characters/it-consultant.mjs` to `characters/<id>.mjs` in this skill and
change the art. Use lowercase letters, digits and hyphens in the ID. Keep the
finished file there so the character can be edited later.

A character file exports a function that returns `palette` and one function per
kind: `frame(view, pose)`, `portrait(mouth)` and `figure()`. Leave out the kinds
you don't make. Each returns a grid of letters.

### Walking sheet

The views are `down`, `left`, `right` and `up`. The poses
are `stepA`, `idle` and `stepB`. `frame` returns a 32 × 32 grid. Each
letter is a palette color and `.` is transparent.

Start with the front idle frame and preview it before drawing the rest, because
every other frame depends on that design.

- **Feet:** reach y 31 in every frame. Otherwise the character bounces while walking.
- **Steps:** move the head down one pixel and change the leading foot. Swing the
  arm opposite that foot forward.
- **Side views:** draw the left view and mirror it. Then correct anything that
  belongs to one side of the body, such as a bag, hair part or badge.
- **Same foot:** let the same foot lead step A in all four views.
- **Space:** leave at least one empty column on each side so nothing is clipped.
- **Glasses:** use white lenses and a lighter lower rim. If the eyes touch a dark
  rim, they look like sunglasses.

### Talking portrait and full figure

These are too large for letter art alone. Build them in layers from back to front
with the `shape` and `line` helpers, and use `strip` for small details such as
eyes, mouths and buttons. The helpers are documented in `scripts/sprite.mjs`.

Reuse the palette and the features from the walking sheet, including which side a
bag or hair part is on, so it is clearly the same person.

- **Portrait:** `portrait` receives `closed`, `half` or `open` and returns a
  64 × 64 grid. Change only the mouth between frames, or the whole face jitters.
  Let the shoulders run off the bottom edge.
- **Figure:** `figure` returns a 64 × 96 grid. Use more adult proportions than on
  the map, with the head about a third of the height. Keep the feet on y 95. A
  pose or an object in the hand shows personality.
- **Eyes:** at this size, show skin through the lenses and draw the eyes separately
  from the frames.
- **Small objects:** check that they can't be mistaken for something else. A clear
  cup of coffee looked like beer until it became a paper cup with a lid.

## 3. Build and review

```bash
node $SKILL/scripts/sprite.mjs build $SKILL/characters/<id>.mjs <temp>/<id>.png [sheet|portrait|figure]
node $SKILL/scripts/sprite.mjs check <temp>/<id>.png
node $SKILL/scripts/sprite.mjs preview <temp>/<id>.png <temp>/<id>-preview.png
```

The default kind is `sheet`. `check` and `preview` recognize the kind from the
image size. Use a temporary folder until the image is finished. Open the preview
and look at every cell. `check` finds wrong sizes, empty or identical frames,
floating feet, clipped edges and portraits where more than the mouth moves. It can't tell whether the character looks right, so fix
what you see and repeat.

For a PNG made elsewhere, run `check` and `preview` on it directly. It must be an
8-bit RGB or RGBA PNG. Scale larger art with nearest-neighbor.

## 4. Add it to the game

### Walking sheet

1. Copy the PNG to `acdc-rpgjs-game/public/spritesheets/<id>.png`. Check that the
   name is free. Replace an existing sheet only when the user asks, since accounts
   and NPCs may share it. `hero.png` is also the default player.
2. Add the ID to `playerSprites` in `acdc-rpgjs-game/src/modules/main/sprites.ts`.
   `config.client.ts` builds its list from there and needs no change.
3. Run the sprite tests. They fail if a PNG in the folder isn't registered.

   ```bash
   (cd acdc-rpgjs-game && node --test test/sprites.test.mjs)
   ```

Only assign the sprite when the user asks:

- **Account:** set `graphic` in `acdc-rpgjs-game/src/modules/main/accounts.ts`.
- **NPC:** change the graphic ID in its `TiledNpc` or `WalkingNpc` call in
  `acdc-rpgjs-game/src/modules/main/maps/`.

### Talking portrait

1. Copy the PNG to `acdc-rpgjs-game/public/portraits/<id>.png`.
2. Add the ID to `talkingPortraits` in `acdc-rpgjs-game/src/modules/main/portraits.ts`.
3. Run `(cd acdc-rpgjs-game && node --test test/portraits.test.mjs)`.

`TiledNpc` and `WalkingNpc` then show the portrait whenever the NPC uses that
graphic and has a speaker name. For a direct `showText` or `showChoices` call, pass
`face: talkingFace('<id>')` in the options. The mouth moves while the text types and
closes when it is done. The size and the closing are set in
`components/field-dialog.css`.

### Full figure

Copy the PNG to `acdc-rpgjs-game/public/figures/<id>.png`. No registration is needed
and nothing in the game shows figures yet. In HTML components, use
`figures/<id>.png` with `image-rendering: pixelated` at a whole-number scale. The
trainer card in the start menu and future battles are the natural places.

## 5. Check it in the game

Run `node dev.mjs status` and follow the shared preview rules in `AGENTS.md`.
If the user wants the servers left stopped, skip this step and say so.

```bash
node $SKILL/scripts/live-check.mjs <id> <temp>/<id>-live.png
```

The script logs in as the local `judge` account, selects the sprite with `C`,
walks in each direction and saves one image. Don't run it while someone is using
that account. Open the image and confirm that it shows the new character, that it
faces the right way and that it returns to idle. If the old sprite appears, the
server may not have loaded the new `sprites.ts` yet.

The script covers only the walking sheet. For a portrait, talk to an NPC that uses
the graphic and take one screenshot while the text types and one after it finishes.
Also check a narrow window, where the portrait is shown at half the size.

**Don't run `npm run build` while the preview is running.** The build empties
`dist/client`, which crashes Wrangler and takes Vite down with it. Vite on port 5173
serves new PNGs without a build. Port 8787 needs one, so ask the user before
stopping the preview to build.

## 6. Deliver

Tell the user the PNG paths, the graphic ID, how to select the sprite in the game (`C`),
where each image is used, and which checks you ran. Mention anything left untested.
