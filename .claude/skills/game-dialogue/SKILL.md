---
name: game-dialogue
description: Write or edit text and story content for the ACDC RPGJS game - NPC lines, signs, quest dialogue, rival taunts, item and Pokémon descriptions. Use for anything a player reads, even for requests like "add someone to talk to", "make this funnier", "write a quest about backups" or "what would Oak say here".
---

# Game dialogue

[LORE.md](../../../LORE.md) is the only source for the story. Read the sections
you need: 2 places, 3 Challengers, 4 Pokémon, 5 judges and badges, 6 Team
Houses, 7 AI Slop, 8 final challenge, 9 rules of the universe, 10 tone.

## Write

- Use one to three short text boxes. Give a hint, a joke or a story beat, and
  put anything the player must do in plain words.
- Joke about tech habits, consulting culture and developer mistakes, never about
  a participant. Several characters are based on real people.
- AI Slop is the enemy, not AI. Only judges award official badges, and battles
  give no competition points.
- Prefer a concrete detail to a pun: "I automated the sprinklers. That pond used
  to be a flower bed."

| Speaker | Voice |
|---|---|
| Professor Oak | Warm mentor who has seen every demo fail |
| Rival Challenger | Boastful, leans on AI, complains about your choices |
| Poké Mart Clerk | Cheerful seller of free cloud trials |
| Bulbasaur | Enterprise Architect: legacy systems and approvals |
| Squirtle | Security Specialist: extra sign-ins and blocked ports |
| Charmander | Rapid Developer: ships on Friday, fights fires |

## Add to the game

- Map text is in `acdc-rpgjs-game/src/modules/main/maps/`, starter text in
  `starters.ts` and quest text in `quests/`, both in `src/modules/main/`.
- Use the helpers in `event.ts`. An array gives a random line per talk. For
  `TiledNpc`, a function of `player` gives lines that follow quest progress.
- Signs use `"TITLE\nText"`.
- A new NPC or sign needs a Tiled point with the same name. See the
  `map-studio` skill.

Read the result in the game, then run `npm run -s check`. Some tests and
scenarios assert exact lines, so search for the old text when you change it.

```bash
node scripts/play.mjs "goto viridian-city" "near Gardener" talk
```
