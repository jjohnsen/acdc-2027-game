import { readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const file = join(import.meta.dirname, '../.watch.pid')

export function watcherPid() {
  try {
    const pid = Number(readFileSync(file, 'utf8'))
    if (!Number.isSafeInteger(pid) || pid <= 0) throw new Error('Invalid watcher PID in ' + file)
    process.kill(pid, 0)
    return pid
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ESRCH') return null
    throw error
  }
}

export function claimWatcher() {
  if (watcherPid()) return false
  try { unlinkSync(file) } catch (error) { if (error.code !== 'ENOENT') throw error }
  writeFileSync(file, String(process.pid), { flag: 'wx' })
  return true
}
