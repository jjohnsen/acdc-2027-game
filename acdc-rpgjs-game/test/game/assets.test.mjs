import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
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
