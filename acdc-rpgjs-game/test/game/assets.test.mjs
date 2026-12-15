import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import { moves, species } from '../../src/modules/main/battle/data.ts'
import { battleSounds, moveSound } from '../../src/modules/main/components/battle-sounds.ts'
import { portraitSheets, talkingFace, talkingPortraits } from '../../src/modules/main/portraits.ts'
import { playerSprites } from '../../src/modules/main/sprites.ts'

const images = folder => readdirSync(new URL(`../../public/${folder}/`, import.meta.url))
    .filter(file => file.endsWith('.png')).map(file => file.slice(0, -4)).sort()

test('all spritesheets and talking portraits are registered', () => {
    assert.deepEqual([...playerSprites].sort(), images('spritesheets'))
    assert.deepEqual([...talkingPortraits].sort(), images('portraits'))
})

test('only graphics with a portrait get a talking face', () => {
    const face = talkingFace('it-consultant')
    assert.ok(portraitSheets.find(sheet => sheet.id === face.id).textures[face.expression])
    assert.equal(talkingFace('hero'), undefined)
})

test('every battle sound has a file, and every move and Pokémon has its sounds', () => {
    const files = readdirSync(new URL('../../public/sounds/', import.meta.url)).map(file => 'sounds/' + file).sort()
    assert.deepEqual(battleSounds.map(sound => sound.src).sort(), files)
    const names = Object.keys(species).flatMap(name => [`cry-${name.toLowerCase()}`, `cry-${name.toLowerCase()}-faint`])
    for (const name of [...names, ...Object.keys(moves).map(move => moveSound(move, 'pidgey'))]) {
        assert.ok(files.includes(`sounds/${name}.wav`), name)
    }
})
