import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { build } from 'esbuild'
import { tsImport } from 'tsx/esm/api'

test('all spritesheets are registered for players', async () => {
    const { playerSprites } = await tsImport('../src/modules/main/sprites.ts', import.meta.url)
    const files = await readdir(new URL('../public/spritesheets/', import.meta.url))
    assert.deepEqual([...playerSprites].sort(), files.filter(file => file.endsWith('.png')).map(file => file.slice(0, -4)).sort())
})

test('sprite action cycles from the current graphic and wraps around', async () => {
    const { playerSprites } = await tsImport('../src/modules/main/sprites.ts', import.meta.url)
    const result = await build({
        absWorkingDir: fileURLToPath(new URL('..', import.meta.url)),
        entryPoints: ['src/modules/main/player.ts'],
        bundle: true,
        write: false,
        format: 'cjs',
        plugins: [{
            name: 'server-components',
            setup(builder) {
                builder.onResolve({ filter: /^@rpgjs\/server$/ }, args => ({ path: args.path, namespace: 'mock' }))
                builder.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({ contents: 'export const Components = {};' }))
            }
        }]
    })
    const module = { exports: {} }
    runInNewContext(result.outputFiles[0].text, { module, exports: module.exports, console })
    let graphic = 'jaj'
    const player = {
        graphics: () => [graphic],
        setGraphic: value => { graphic = value }
    }
    const onInput = module.exports.player.onInput
    onInput(player, { action: 'unrelated' })
    assert.equal(graphic, 'jaj')
    for (let index = 1; index <= playerSprites.length; index++) {
        onInput(player, { action: 'cycle-sprite' })
        assert.equal(graphic, playerSprites[(playerSprites.indexOf('jaj') + index) % playerSprites.length])
    }
    graphic = 'unknown'
    onInput(player, { action: 'cycle-sprite' })
    assert.equal(graphic, playerSprites[0])
})