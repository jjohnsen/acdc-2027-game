import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { tsImport } from 'tsx/esm/api'

const { talkingFace, talkingPortraits, portraitSheets } = await tsImport('../src/modules/main/portraits.ts', import.meta.url)

test('all talking portraits are registered', async () => {
    const files = await readdir(new URL('../public/portraits/', import.meta.url))
    assert.deepEqual([...talkingPortraits].sort(), files.filter(file => file.endsWith('.png')).map(file => file.slice(0, -4)).sort())
})

test('NPCs only get a face when their graphic has a portrait', async () => {
    const { Npc } = await tsImport('../src/modules/main/event.ts', import.meta.url)
    const optionsFor = async graphic => {
        let shown
        await Npc(graphic, 'Hi', 'Someone').onAction({ playSound() {}, showText(_text, options) { shown = options } })
        return shown
    }
    const { face } = await optionsFor('it-consultant')
    assert.deepEqual(face, talkingFace('it-consultant'))
    const sheet = portraitSheets.find(entry => entry.id === face.id)
    assert.ok(sheet.textures[face.expression])
    assert.equal((await optionsFor('hero')).face, undefined)
})
