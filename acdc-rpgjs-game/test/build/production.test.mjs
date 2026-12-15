import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { access, cp, mkdtemp, readdir, readFile, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const root = join(import.meta.dirname, '../..')

// The build empties dist/, which the shared preview serves, so build a copy.
test('the production build has the maps and theme, but no server code in the browser', async t => {
    const copy = await mkdtemp(join(tmpdir(), 'acdc-build-'))
    t.after(() => rm(copy, { recursive: true, force: true }))
    for (const name of ['index.html', 'package.json', 'public', 'src', 'tsconfig.json', 'vite.config.ts']) {
        await cp(join(root, name), join(copy, name), { recursive: true })
    }
    await symlink(join(root, 'node_modules'), join(copy, 'node_modules'), 'junction')
    execFileSync('npm', ['run', 'build'], { cwd: copy, stdio: 'pipe', shell: process.platform === 'win32' })

    const client = join(copy, 'dist/client')
    await access(join(client, 'map/pallet-town.png'))
    assert.doesNotMatch(await readFile(join(client, 'index.html'), 'utf8'), /node_modules/)

    const read = async extension => {
        const files = (await readdir(join(client, 'assets'))).filter(file => file.endsWith(extension))
        return (await Promise.all(files.map(file => readFile(join(client, 'assets', file), 'utf8')))).join('\n')
    }
    assert.match(await read('.css'), /--rpg-ui-body-bg:/)
    assert.doesNotMatch(await read('.js'), /Thomas Sandsør|deployment records are unavailable/)
})
