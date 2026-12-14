import { existsSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

// Write dependencies before maps. Prepare all replacements first and roll
// back earlier renames if Windows refuses a later one (e.g. a file lock).
export function publish(temp, output, outputs, checkOnly) {
  const changes = []
  for (const [name, bytes] of outputs) {
    const target = join(output, name)
    const staged = join(temp, name)
    mkdirSync(dirname(staged), { recursive: true })
    const backup = staged + '.bak'
    if (existsSync(target)) {
      if (!lstatSync(target).isFile()) throw new Error('Cannot replace ' + target)
      const prior = readFileSync(target)
      if (bytes.equals(prior)) continue
      writeFileSync(backup, prior)
    }
    writeFileSync(staged, bytes)
    changes.push({ staged, target, backup })
  }
  const applied = []
  if (!checkOnly) {
    try {
      for (const change of changes) {
        renameSync(change.staged, change.target)
        applied.push(change)
      }
    } catch (error) {
      for (const { target, backup } of applied.reverse()) {
        if (existsSync(backup)) renameSync(backup, target)
        else rmSync(target)
      }
      throw error
    }
  }
  return changes.map(({ target }) => basename(target))
}
