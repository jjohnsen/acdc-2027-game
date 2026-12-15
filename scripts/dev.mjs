// Foreground preview for the game and optional map watcher. Never adopt existing processes.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { watcherPid } from '../acdc-map-studio/scripts/watcher.mjs'

const game = join(import.meta.dirname, '../acdc-rpgjs-game')
const studio = join(import.meta.dirname, '../acdc-map-studio')
const workerPort = 8787
const vitePort = 5173
const children = new Set()
const windows = process.platform === 'win32'
let stopping = false

async function probe(port) {
  // Vite may bind only ::1 while Wrangler binds 127.0.0.1.
  const states = await Promise.all(['127.0.0.1', '[::1]'].map(host => probeHost(host, port)))
  return ['ready', 'occupied', 'unverified', 'offline'].find(state => states.includes(state))
}

async function probeHost(host, port) {
  const url = 'http://' + host + ':' + port
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(2000) })
    const html = await response.text()
    const gamePage = response.ok && html.includes('<title>RPGJS Game</title>')
    const vite = html.includes('/@vite/client')
    return gamePage && vite === (port !== workerPort) ? 'ready' : 'occupied'
  } catch (error) {
    // Timeouts, denied access and unexpected responses are unsafe to reuse.
    return ['ECONNREFUSED', 'EAFNOSUPPORT', 'ENETUNREACH'].includes(error.cause?.code) ? 'offline' : 'unverified'
  }
}

function stop() {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (!child.pid) continue
    if (windows) spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'])
    else {
      try { process.kill(-child.pid, 'SIGTERM') }
      catch (error) { if (error.code !== 'ESRCH') throw error }
    }
  }
}

function fail(error) {
  if (stopping) return
  console.error('[preview]', error.message)
  process.exitCode = 1
  stop()
}

function start(cwd, script, env = {}) {
  console.log('[preview] Starting', script)
  const child = spawn('npm', ['run', script], {
    cwd, env: { ...process.env, ...env }, detached: !windows, shell: windows,
    stdio: ['ignore', 'inherit', 'inherit']
  })
  children.add(child)
  child.on('error', fail)
  child.on('exit', () => {
    children.delete(child)
    fail(new Error(script + ' exited unexpectedly'))
  })
}

async function ensure(script, port, state) {
  if (state === 'ready' || stopping) return
  if (state !== 'offline') throw new Error('Cannot verify the service on port ' + port)
  start(game, script)
  const deadline = Date.now() + 45000
  while (!stopping && Date.now() < deadline) {
    if (await probe(port) === 'ready') return
    await sleep(400)
  }
  if (!stopping) throw new Error(script + ' did not become ready on port ' + port)
}

async function main() {
  const mode = process.argv[2] ?? 'start'
  if (!['start', 'status', 'maps'].includes(mode)) throw new Error('Usage: node scripts/dev.mjs [start|maps|status]')
  const [workerState, viteState] = await Promise.all([probe(workerPort), probe(vitePort)])
  console.log('Worker', 'http://localhost:' + workerPort, workerState)
  console.log('Vite', 'http://localhost:' + vitePort, viteState)
  const pid = watcherPid()
  console.log('Map watcher', pid ? 'running (PID ' + pid + ')' : 'offline')
  if (mode === 'status' || stopping) return

  if (viteState === 'unverified') {
    throw new Error('Cannot verify Vite. Check the host terminal before starting another instance.')
  }
  if (viteState === 'occupied') throw new Error('Port 5173 is occupied by another app')
  if (workerState === 'offline' && !existsSync(join(game, 'dist/client/index.html'))) {
    throw new Error('Run npm --prefix acdc-rpgjs-game run build once to prepare Wrangler assets.')
  }
  await ensure('worker', workerPort, workerState)
  await ensure('dev', vitePort, viteState)
  if (stopping) return
  if (mode === 'maps' && !watcherPid()) {
    const tiled = join(studio, 'utils/tiled/tiled')
    start(studio, 'watch', process.platform === 'linux' && !process.env.TILED_EXE && existsSync(tiled)
      ? { TILED_EXE: tiled } : {})
  }
  console.log('[preview] http://localhost:' + vitePort,
    children.size ? '— Ctrl+C stops only services started here.' : '— Reusing running services.')
}

process.on('SIGINT', stop)
process.on('SIGTERM', stop)
main().catch(fail)
