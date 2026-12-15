# ACDC 2027 Game

An RPGJS game in `acdc-rpgjs-game/` and its Tiled maps in `acdc-map-studio/`.
Run the commands below from the repo root.

Read the guide for the area you change:

- Maps, tilesets and collisions: [`acdc-map-studio/AGENTS.md`](acdc-map-studio/AGENTS.md)
- Game code, accounts and NPCs: [`acdc-rpgjs-game/AGENTS.md`](acdc-rpgjs-game/AGENTS.md)
- Character art: [`character-sprite` skill](.claude/skills/character-sprite/SKILL.md)
- Dialogue and story: [`LORE.md`](LORE.md), tone in section 10

The TMX, TSX and PNG files in `acdc-rpgjs-game/src/tiled/` are generated from
Map Studio. Don't edit them by hand.

## Development loop

Use the cheapest check that can prove the change.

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

## Shared local preview

People and agents share one running game, so reuse it.

- Check it with `node dev.mjs status`. If a sandbox hides the ports, check from
  the host. Find out why a port is `unverified` or `occupied` before starting anything.
- If it is offline and you need it, run `node dev.mjs` in a foreground terminal,
  or `node dev.mjs maps` for live map editing. Stop it with Ctrl+C when done.
  Don't start parallel launchers or use other ports.
- Leave services you didn't start running. Respect requests to keep them stopped.
- Use port 5173. It picks up client and server changes without a build. Port
  8787 serves the last client build.
- Ask before running `npm run build` while the preview is running. It replaces
  the files Wrangler serves and can stop the preview.
