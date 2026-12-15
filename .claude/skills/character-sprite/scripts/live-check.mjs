// Select a sprite in the running game, walk in all four directions and save
// one contact sheet. Needs the shared preview and playwright-cli.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createImage, pixel, readPng, writePng } from './png.mjs'

const [id, output, url = 'http://localhost:5173'] = process.argv.slice(2)
if (!id || !output) {
  console.error('Usage: live-check.mjs <graphic-id> <out.png> [url]')
  process.exit(2)
}
const source = readFileSync(resolve(import.meta.dirname, '../../../../acdc-rpgjs-game/src/modules/main/sprites.ts'), 'utf8')
const ids = [...source.matchAll(/['"]([^'"]+)['"]/g)].map(match => match[1])
if (!ids.includes(id)) throw new Error(id + ' is not registered in sprites.ts')
// The judge account has no graphic of its own, so it starts as hero.
const presses = (ids.indexOf(id) - ids.indexOf('hero') + ids.length) % ids.length

const temp = mkdtempSync(join(tmpdir(), 'sprite-check-'))
const session = 'sprite-' + process.pid
const cli = (...args) => execFileSync('playwright-cli', ['-s=' + session, ...args], { cwd: temp, encoding: 'utf8' })
const shots = ['left', 'right', 'up', 'down'].flatMap(view => [view + '-walk', view + '-idle'])
const size = 160

writeFileSync(join(temp, 'walk.js'), `async page => {
  const dir = ${JSON.stringify(temp + '/')}
  const clip = { x: 320, y: 200, width: ${size}, height: ${size} }
  await page.setViewportSize({ width: 800, height: 600 })
  await page.getByRole('textbox', { name: 'Email or username' }).fill('judge')
  await page.getByRole('textbox', { name: 'Password' }).fill('local')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForTimeout(7000)
  for (let i = 0; i < ${presses}; i++) {
    await page.keyboard.press('c', { delay: 80 })
    await page.waitForTimeout(500)
  }
  for (const view of ['left', 'right', 'up', 'down']) {
    const key = 'Arrow' + view[0].toUpperCase() + view.slice(1)
    await page.keyboard.down(key)
    await page.waitForTimeout(450)
    await page.screenshot({ path: dir + view + '-walk.png', clip })
    await page.keyboard.up(key)
    await page.waitForTimeout(600)
    await page.screenshot({ path: dir + view + '-idle.png', clip })
  }
}`)

try {
  cli('open', url, '--browser=chromium')
  const log = cli('run-code', '--filename=walk.js')
  if (/^### Error/m.test(log)) throw new Error(log)
  const sheet = createImage(size * 4, size * 2)
  shots.forEach((name, index) => {
    const shot = readPng(join(temp, name + '.png'))
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      pixel(sheet, (index % 4) * size + x, Math.floor(index / 4) * size + y).set(pixel(shot, x, y))
    }
  })
  writePng(output, sheet)
  console.log('Wrote', output, '\nTop: left walk, left idle, right walk, right idle\nBottom: up walk, up idle, down walk, down idle')
} finally {
  try { cli('close') } catch {}
  rmSync(temp, { recursive: true, force: true })
}
