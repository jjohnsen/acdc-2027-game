// Run type check and offline tests in parallel. Print one line per passing
// check and only the failures otherwise. `--full` adds the production build.
import { spawn } from 'node:child_process'
import { join } from 'node:path'

const game = join(import.meta.dirname, '../acdc-rpgjs-game')
const studio = join(import.meta.dirname, '../acdc-map-studio')
const checks = [['typecheck', game], ['test', game, 'game tests'], ['test', studio, 'studio tests']]
if (process.argv.includes('--full')) checks.push(['test:production', game, 'production build'])

const results = await Promise.all(checks.map(([script, cwd, label = script]) => new Promise(resolve => {
  const started = Date.now()
  const child = spawn('npm', ['run', '-s', script], { cwd, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] })
  let output = ''
  child.stdout.on('data', data => { output += data })
  child.stderr.on('data', data => { output += data })
  child.on('error', error => resolve({ label, ok: false, output: error.message }))
  child.on('close', code => {
    const tests = output.match(/^ℹ pass (\d+)$/m)?.[1]
    const failures = output.indexOf('✖ failing tests:')
    const seconds = ((Date.now() - started) / 1000).toFixed(1)
    console.log(code === 0 ? 'ok  ' : 'FAIL', label, tests ? `(${tests} passed, ${seconds}s)` : `(${seconds}s)`)
    resolve({ label, ok: code === 0, output: failures < 0 ? output : output.slice(failures) })
  })
})))

const limit = 6000
for (const { label, output } of results.filter(result => !result.ok)) {
  console.log(`\n--- ${label}\n${output.trim().slice(0, limit)}${output.length > limit ? '\n[truncated]' : ''}`)
  process.exitCode = 1
}
