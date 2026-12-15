---
name: game-audio
description: Add, extract, change or debug sound effects, Pokémon cries and music for the ACDC RPGJS game. Covers rendering FireRed songs and effects to WAV and MP3, loop points, volume, playing them in the game and checking them without hearing them. Use for anything about audio, even for requests like "add music to Pallet Town", "this attack needs a sound", "use the trainer battle theme" or "the sound is too loud".
---

# Game audio

FireRed has no audio files for songs and effects, only notes and instruments for the
GBA sound chip. `acdc-map-studio/scripts/import-battle-sounds.mjs` plays those notes
and writes files to `acdc-rpgjs-game/public/sounds/`. It already handles 340 of the 347
songs and effects, so extend its lists, not its renderer.

## Add a sound

Run commands from the repo root.

1. Find the name in `acdc-map-studio/reference/pokefirered/sound/songs/midi/`. Effects
   start with `se_` and music with `mus_`. To see what FireRed plays and when, search
   `src/` for `MUS_` or `SE_`, and `data/battle_anim_scripts.s` for attacks.
2. Add it to a list at the top of the importer:
   - `effects`: `[FireRed name, start frame]` pairs, 60 frames a second. Several can be
     combined. At most 4 seconds. Short tunes without a loop, such as `mus_obtain_item`,
     also go here.
   - `music`: songs that loop.
   - `cries`: Pokémon names. Each gives a normal and a fainting cry.
3. Render only the new files:

   ```bash
   npm --prefix acdc-map-studio install   # once, for the MP3 encoder
   node acdc-map-studio/scripts/import-battle-sounds.mjs music-wild cry-pidgey
   ```

4. Register it in `acdc-rpgjs-game/src/modules/main/components/battle-sounds.ts`. For
   music, also copy the loop numbers that the importer prints into `musicLoops`. A test
   fails if a file isn't registered or a registered file is missing.
5. Play it with `playBattleSound` or `playBattleMusic`. The second returns a function
   that stops the music, or fades it out if given milliseconds.

## Check it

You can't hear the result, so measure it and ask the user to listen. `sounds` starts
logging the first time and then prints what was played:

```bash
node scripts/play.mjs --as=<account> sounds "battle Rattata 2" "press Enter until ▶FIGHT" sounds
```

The log also shows whether music still loops after it should have stopped. Wrong
instruments, pitch and balance need a person.

## Good to know

- **Source files:** the importer reads the `.s` and `.bin` files that a pokefirered
  build creates. They aren't in Git, and neither is the checkout. If they are missing,
  run `make` there, or copy them from a checkout that has been built.
- **Not supported:** `mus_victory_gym_leader`, `mus_poke_tower`, `mus_viridian_forest`,
  `mus_sevii_dungeon`, `se_m_hydro_pump` and `se_sliding_door`. They use instruments the
  renderer can't read yet.
- **Left out on purpose:** stereo and a faint echo on two instruments.
- **Formats:** effects are 8-bit WAV at 22 KB a second. Music is MP3 at 8 KB a second,
  because the battle theme alone would be 1 MB as WAV.
- **Loops:** the file plays the intro, the loop and a little of the next round. The
  loop starts one second late, so it includes the tail of its last notes. That makes
  it gapless in MP3 too. Never trim the file, and never use RPGJS's own `loop`, which
  repeats the intro as well.
- **Volume:** the importer makes all files equally loud. Set the balance where the sound
  is played: effects use 0.5 and music 0.25.
- **Double start:** RPGJS can open a screen twice and drop the first one right away.
  Wait a moment before the first sound, as `showTurn` in `battle.ce` does.
