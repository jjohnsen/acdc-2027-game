// Drive the running game with short text steps and print what happened as text.
// Needs the shared preview (`node scripts/dev.mjs`) and playwright-cli.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const usage = `Usage: node scripts/play.mjs [options] <step> [<step> ...]
       node scripts/play.mjs [options] run [scenario ...]

Steps (quote steps that contain spaces):
  state                     Map, position, progress and nearest events
  events                    All event names on the current map
  goto <map> [x y]          Jump to a map's start, or to map pixels
  near <event>              Stand beside an event, facing it
  walk <up|down|left|right> <tiles>
  talk                      Use action and read dialogue until it ends or asks.
                            Skips keys and typewriter. Use press Space to test them
  choose <text>             Pick a dialogue choice, then keep reading
  press <key>               Press any key, such as Escape, and print open GUIs
  press <key> until <text>  Repeat until the open GUIs contain the text.
                            Without any GUI the text is "no open GUI"
  battle [species] [level]  Start a wild battle (default: Rattata 3)
  starter <name>            Set the starter
  quest <id> <stage>        Set a quest stage
  reset                     Clear this account's starter and quests
  expect <text>             Fail unless the last step printed this text
  shot <name>               Save test-screenshots/<name>.png
  wait <ms>
  sounds                    Start logging sounds, then print those played since the
                            last call and which still loop

Options:
  --as=<account>   Account to play as (default: player). It replaces any open
                   session for that account, so pick one nobody is using.
  --keep           Leave the browser open. The next --keep call continues there.
  --url=<url>      Default: http://localhost:5173

Scenarios live in acdc-rpgjs-game/scenarios/, one step per line.`

const root = join(import.meta.dirname, '..')
const scenarioDir = join(root, 'acdc-rpgjs-game/scenarios')
const screenshots = join(root, 'test-screenshots')
const argv = process.argv.slice(2)
const options = argv.filter(arg => arg.startsWith('--'))
const steps = argv.filter(arg => !arg.startsWith('--'))
const option = (name, fallback) => options.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback
const unknown = options.filter(arg => arg !== '--keep' && !/^--(as|url)=./.test(arg))
if (!steps.length || unknown.length) {
  console.error(unknown.length ? `Unknown option ${unknown.join(', ')}\n\n${usage}` : usage)
  process.exit(2)
}

const account = option('as', 'player')
const url = option('url', 'http://localhost:5173')
const keep = options.includes('--keep')
// The account is the session name, so agents on different accounts can work in parallel.
const session = 'play-' + account
const readScenario = name => readFileSync(join(scenarioDir, name + '.txt'), 'utf8')
  .split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'))
const names = steps[0] !== 'run' ? [] : steps.length > 1 ? steps.slice(1)
  : readdirSync(scenarioDir).filter(file => file.endsWith('.txt')).map(file => file.slice(0, -4)).sort()
// Named spawns resolve late and can leave the client at its old position, so
// jumps use coordinates, like Warp in event.ts.
const starts = Object.fromEntries(readdirSync(join(root, 'acdc-rpgjs-game/src/tiled'))
  .filter(file => file.endsWith('.tmx')).flatMap(file => {
    const tag = readFileSync(join(root, 'acdc-rpgjs-game/src/tiled', file), 'utf8').match(/<object [^>]*name="start"[^>]*>/)?.[0]
    const at = axis => Number(tag.match(new RegExp(` ${axis}="([^"]+)"`))[1])
    return tag ? [[file.slice(0, -4), { x: at('x'), y: at('y') }]] : []
  }))
const runs = steps[0] === 'run'
  ? names.map(name => ({ name, steps: readScenario(name) }))
  : [{ name: '', steps }]

// Vite may listen on ::1 only, while Node tries 127.0.0.1 for localhost.
const addresses = ['localhost', '127.0.0.1', '[::1]'].map(host => url.replace('//localhost', '//' + host))
try {
  await Promise.any(addresses.map(address => fetch(address, { signal: AbortSignal.timeout(3000) })))
} catch {
  console.error(`No game at ${url}. Run "node scripts/dev.mjs status", then "node scripts/dev.mjs" if it is offline.`)
  process.exit(2)
}

// Runs inside playwright-cli. Must not use anything outside its own body.
async function play(page, { steps, account, url, fresh, starts, screenshots, failureShot }) {
  const lines = []
  const problems = new Set()
  const onError = error => problems.add(String(error.message ?? error).slice(0, 300))
  const onConsole = message => {
    if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) onError({ message: message.text() })
  }
  page.on('pageerror', onError)
  page.on('console', onConsole)

  const view = () => page.evaluate(() => window.acdcDev?.view())
  const request = async command => {
    const result = await page.evaluate(command =>
      window.acdcDev.request(command).catch(error => ({ error: error.message })), command)
    if (result.error) throw new Error(result.error)
    return result
  }
  const until = async (check, timeout, problem) => {
    const deadline = Date.now() + timeout
    for (;;) {
      const value = await check().catch(() => undefined)
      if (value) return value
      if (Date.now() > deadline) {
        if (problem) throw new Error(problem)
        return undefined
      }
      await page.waitForTimeout(40)
    }
  }
  let lastMap = ''
  const tile = value => Math.floor(value / 16)
  const place = ({ map, x, y }) => `${map} at ${x},${y} (tile ${tile(x)},${tile(y)})`
  const describe = state => [
    `${place(state)} facing ${state.direction}`,
    `starter ${state.starter || 'none'}`,
    ...Object.entries(state.quests).map(([id, stage]) => `${id} ${stage}`)
  ].join(' | ')
  const event = ({ name, x, y }) => `${name} (${tile(x)},${tile(y)})`
  // Wait for the client first. A message sent to a room before its first sync
  // is done can leave the client at its old position.
  const settled = async map => {
    const problem = map ? `Did not arrive on ${map}` : 'The game did not become ready'
    let before = ''
    let since = Date.now()
    await until(async () => {
      const client = await view()
      if (!client?.map || client.x === undefined || (map && client.map !== map)) return false
      const now = place(client)
      if (now !== before) [before, since] = [now, Date.now()]
      return Date.now() - since > (before.startsWith(lastMap + ' ') ? 80 : 400)
    }, 15000, problem)
    // Movement prediction can stay a few pixels off.
    let seen = ''
    const state = await until(async () => {
      const [client, server] = [await view(), await request({ command: 'state' })]
      seen = `client ${place(client)}, server ${place(server)}`
      return client.map === server.map && Math.abs(client.x - server.x) < 8 && Math.abs(client.y - server.y) < 8 && server
    }, 5000)
    if (!state) throw new Error(`Client and server disagree about the position: ${seen || 'no reply from the server'}`)
    lastMap = state.map
    return state
  }
  const dialog = async () => {
    const gui = (await view()).guis.find(gui => gui.id === 'rpg-dialog')
    return gui && { ...gui.data, openId: gui.openId }
  }
  // Answer the open dialogue. Returns the next one, or undefined when it ends.
  const answer = async (current, choice) => {
    await page.evaluate(choice => window.acdcDev.answer(choice), choice)
    // Storage calls between two messages can leave a short gap.
    const next = await until(async () => {
      const now = await dialog()
      return now && now.openId !== current.openId ? now : undefined
    }, 400)
    if (!next && (await dialog())?.openId === current.openId) throw new Error('Dialogue did not advance')
    return next
  }
  const guis = async () => {
    const selected = await page.locator('.start-menu li[data-selected="true"]').allTextContents()
    const battle = await page.locator('.battle-text, .battle-panel button[data-selected="true"], .battle-numbers').allTextContents()
    return (await view()).guis.map(gui => {
      if (gui.id === 'battle') return `battle against ${gui.data.foe.name}: ${battle.map(text => text.trim().replace(/\s+/g, ' ')).join(' | ')}`
      if (gui.id === 'rpg-dialog') return `rpg-dialog ${gui.data.speaker ?? ''}: ${gui.data.message}`
      const cursor = gui.id === 'start-menu' ? selected.join('') + ' ' : ''
      return `${gui.id} ${cursor}${JSON.stringify(gui.data)}`.slice(0, 400)
    }).join('\n') || 'no open GUI'
  }
  // The game polls keys and misses short presses. CanvasEngine's own helper
  // holds for 200 ms. Arrows repeat after 150 ms, so hold them a little less.
  const key = async name => {
    await page.keyboard.press(name, { delay: name.startsWith('Arrow') ? 140 : 200 })
    await page.waitForTimeout(60)
  }
  // Read pages of dialogue. Returns at a choice or when the dialogue ends.
  const read = async current => {
    current ??= await until(dialog, 1500)
    if (!current) return 'no dialogue'
    const spoken = []
    for (let count = 0; current; count++) {
      if (count === 50) throw new Error('Dialogue did not end after 50 messages')
      spoken.push(`${current.speaker ? current.speaker + ': ' : ''}${current.message}`)
      if (current.choices?.length) {
        spoken.push('choices: ' + current.choices.map(choice => choice.text).join(' | '))
        break
      }
      current = await answer(current)
    }
    return spoken.join('\n')
  }
  // Some maps greet the player. Read it so the next step can move.
  const arrival = async state => {
    const greeting = await until(dialog, 250) ? '\n' + await read() : ''
    return place(state) + greeting
  }

  const commands = {
    state: async () => {
      const state = await request({ command: 'state' })
      return `${describe(state)}\nnearest: ${state.events.slice(0, 5).map(event).join(', ')}`
    },
    events: async () => (await request({ command: 'state' })).events.map(event).join(', '),
    goto: async (map, x, y) => {
      const target = x === undefined ? starts[map] : { x: Number(x), y: Number(y) }
      if (!target) throw new Error(`No start on "${map}". Known: ${Object.keys(starts).join(', ')}`)
      if (Number.isNaN(target.x + target.y)) throw new Error('Use: goto <map> [x y]')
      await request({ command: 'goto', map, ...target })
      return arrival(await settled(map))
    },
    near: async (...name) => {
      await request({ command: 'near', name: name.join(' ') })
      const state = await settled()
      // Let the server update its collision list, or the next action finds nobody.
      await page.waitForTimeout(150)
      return `${place(state)} facing ${state.direction}`
    },
    walk: async (direction, count = '1') => {
      if (!['up', 'down', 'left', 'right'].includes(direction) || !(Number(count) > 0)) throw new Error('Use: walk <up|down|left|right> <tiles>')
      const start = await view()
      const goal = Number(count) * 16
      const moved = now => Math.abs(now.x - start.x) + Math.abs(now.y - start.y)
      let now = start
      let last = start
      let lastMove = Date.now()
      await page.keyboard.down('Arrow' + direction[0].toUpperCase() + direction.slice(1))
      try {
        while (now.map === start.map && moved(now) < goal - 4 && Date.now() - lastMove < 500) {
          await page.waitForTimeout(15)
          now = await view()
          if (now.x !== last.x || now.y !== last.y) lastMove = Date.now()
          last = now
        }
      } finally {
        await page.keyboard.up('Arrow' + direction[0].toUpperCase() + direction.slice(1))
      }
      // Tall grass can start a battle.
      const open = await guis()
      if (open.startsWith('battle')) return open
      const end = await settled()
      if (end.map !== start.map) return `entered ${await arrival(end)}`
      return `${place(end)}${moved(end) < goal - 8 ? ` blocked after ${(moved(end) / 16).toFixed(1)} tiles` : ''}`
    },
    talk: async () => {
      if (!await dialog()) await page.evaluate(() => window.acdcDev.act())
      return read()
    },
    choose: async (...words) => {
      const text = words.join(' ').toLowerCase()
      const current = await dialog()
      const index = current?.choices?.findIndex(choice => choice.text.toLowerCase() === text) ?? -1
      if (index < 0) throw new Error(`No choice "${text}". Open: ${current?.choices?.map(choice => choice.text).join(' | ') || 'none'}`)
      const next = await answer(current, index)
      return next ? read(next) : 'no more dialogue'
    },
    press: async (name, word, ...words) => {
      if (!name || (word && (word !== 'until' || !words.length))) throw new Error('Use: press <key> [until <text>]')
      if (!word) {
        await key(name)
        await page.waitForTimeout(250)
        return guis()
      }
      const text = words.join(' ').toLowerCase()
      const reached = async () => {
        const open = await guis()
        return open.toLowerCase().includes(text) && open
      }
      for (let count = 1; count <= 60; count++) {
        await key(name)
        // A key only skips text in a battle, so there is nothing to wait for.
        const fighting = await guis().then(open => open.startsWith('battle'), () => false)
        const open = await until(reached, fighting ? 0 : 600)
        if (open) return open
      }
      throw new Error(`"${text}" did not show. Open: ${await guis()}`)
    },
    battle: async (species = 'Rattata', level = '3') => {
      await request({ command: 'battle', species, level: Number(level) })
      return (await until(async () => (await guis()).startsWith('battle') && guis(), 3000, 'The battle did not open'))
    },
    starter: async name => describe(await request({ command: 'progress', starter: name })),
    quest: async (id, stage) => describe(await request({ command: 'progress', quests: { [id]: stage ?? '' } })),
    reset: async () => describe(await request({ command: 'progress', reset: true })),
    expect: async (...words) => {
      const text = words.join(' ')
      if (!last.toLowerCase().includes(text.toLowerCase())) throw new Error(`Expected "${text}" in: ${last}`)
      return ''
    },
    shot: async name => {
      if (!/^[\w-]+$/.test(name ?? '')) throw new Error('Use letters, digits and hyphens in screenshot names')
      const path = `${screenshots}/${name}.png`
      await page.screenshot({ path })
      return path
    },
    sounds: async () => page.evaluate(() => {
      const name = howl => String(howl._src).split('/').pop()
      if (!window.playedSounds) {
        const started = performance.now()
        window.playedSounds = []
        for (const method of ['play', 'fade', 'stop']) {
          const original = window.Howl.prototype[method]
          window.Howl.prototype[method] = function (...args) {
            // Howler calls play with `true` when it only moves within a sound.
            if (args[1] !== true && !String(this._src).startsWith('data:')) {
              const time = ((performance.now() - started) / 1000).toFixed(1)
              window.playedSounds.push(`${time}s ${method === 'play' ? '' : method + ' '}${name(this)}`)
            }
            return original.apply(this, args)
          }
        }
        return 'logging'
      }
      const looping = window.Howler._howls.filter(howl => howl._sounds.some(sound => !sound._paused && sound._loop)).map(name)
      return `${window.playedSounds.splice(0).join(', ') || 'none'} | still looping: ${looping.join(', ') || 'none'}`
    }),
    wait: async ms => {
      await page.waitForTimeout(Number(ms) || 0)
      return ''
    }
  }

  let last = ''
  let failed = false
  let reloaded = false
  let active = 'login'
  try {
    if (fresh || !await view().catch(() => undefined)) {
      await page.setViewportSize({ width: 800, height: 600 })
      await page.evaluate(id => {
        localStorage.setItem('acdc-quest-account', id)
        // Start at the spawn instead of the last position in this tab.
        sessionStorage.setItem('acdc-dev-position', 'off')
      }, account)
      await page.goto(url)
      await settled()
    }
    await page.evaluate(() => { window.playRun = true })
    for (const step of steps) {
      active = step
      const [name, ...args] = step.split(/\s+/)
      if (!Object.hasOwn(commands, name)) throw new Error(`Unknown step "${name}". Known: ${Object.keys(commands).join(', ')}`)
      const result = await commands[name](...args)
      if (name !== 'expect' && name !== 'wait') last = result
      if (result) lines.push(`${step}: ${result}`)
    }
  } catch (error) {
    failed = true
    reloaded = active !== 'login' && !await page.evaluate(() => window.playRun).catch(() => false)
    lines.push(`FAIL ${active}: ${error.message.split('\n')[0]}`)
    await page.screenshot({ path: failureShot }).then(() => lines.push('screenshot: ' + failureShot), () => {})
  }
  page.off('pageerror', onError)
  page.off('console', onConsole)
  return JSON.stringify({ lines, failed, reloaded, problems: [...problems] })
}

const temp = mkdtempSync(join(tmpdir(), 'acdc-play-'))
const cli = (...args) => execFileSync('playwright-cli', ['-s=' + session, ...args], {
  cwd: temp, encoding: 'utf8', timeout: 180000, stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32'
})
mkdirSync(screenshots, { recursive: true })

try {
  let warm = false
  if (keep) {
    try { warm = cli('--raw', 'eval', '() => Boolean(window.acdcDev)').trim() === 'true' } catch {}
  }
  if (!warm) cli('open', url, '--browser=chromium')
  for (const run of runs) {
    const started = Date.now()
    const input = {
      steps: run.steps, account, url, starts, screenshots, fresh: !warm || steps[0] === 'run',
      failureShot: join(screenshots, `failure-${run.name || 'play'}.png`)
    }
    const file = join(temp, 'play.js')
    writeFileSync(file, `async page => (${play})(page, ${JSON.stringify(input)})`)
    const execute = () => {
      const output = cli('--raw', 'run-code', '--filename=' + file)
      try { return JSON.parse(JSON.parse(output)) } catch { throw new Error(output.trim() || 'No result from playwright-cli') }
    }
    let result = execute()
    if (result.reloaded) {
      // Somebody saved a source file, so this says nothing about the game.
      console.log('The page reloaded during the run because code changed.' + (run.name ? ` Running ${run.name} again.` : ' Run the steps again.'))
      if (run.name) result = execute()
    }
    const seconds = ((Date.now() - started) / 1000).toFixed(1)
    // Passing scenarios need only one line.
    if (!run.name || result.failed) console.log(result.lines.join('\n'))
    if (run.name) console.log(result.failed ? 'FAIL' : 'ok  ', run.name, `(${seconds}s)`)
    if (result.problems.length) console.log('browser errors:\n  ' + result.problems.slice(0, 5).join('\n  '))
    if (result.failed) process.exitCode = 1
  }
} catch (error) {
  console.error('[play]', error.code === 'ENOENT' ? 'playwright-cli is missing. See README.md.' : (error.stderr || error.stdout || error.message).slice(0, 2000))
  process.exitCode = 1
} finally {
  if (!keep) try { cli('close') } catch {}
  rmSync(temp, { recursive: true, force: true })
}
