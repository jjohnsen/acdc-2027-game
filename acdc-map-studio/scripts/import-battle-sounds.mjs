// Render FireRed sound effects (WAV) and battle music (MP3) to the game's public/sounds/.
// The game stores them as notes for the GBA sound chip, so this plays them like
// src/m4a.c does: recorded samples, square waves, short wave tables and noise. It needs
// the .s and .bin files of a built pokefirered checkout.
// Usage: npm install, then node scripts/import-battle-sounds.mjs [name ...]
// Names are the game's, such as music-wild. Without any, it renders everything.
// Read .claude/skills/game-audio/SKILL.md first.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Mp3Encoder } from '@breezystack/lamejs'

const root = join(import.meta.dirname, '..')
const source = join(root, 'reference/pokefirered/sound')
const output = join(root, '../acdc-rpgjs-game/public/sounds')
const rate = 22050
const frameRate = 59.7275
const maxSeconds = 4

// Each game sound, as FireRed effects with the frame where each one starts.
// The delays follow data/battle_anim_scripts.s.
const effects = {
  select: [['se_select', 0]],
  encounter: [['se_pin', 0]],
  'send-out': [['se_ball_open', 0]],
  flee: [['se_flee', 0]],
  faint: [['se_faint', 0]],
  failure: [['se_failure', 0]],
  'low-hp': [['se_low_health', 0], ['se_low_health', 36], ['se_low_health', 72]],
  'stat-down': [['se_m_stat_decrease', 0]],
  'hit-normal': [['se_effective', 0]],
  'hit-strong': [['se_super_effective', 0]],
  'hit-weak': [['se_not_effective', 0]],
  tackle: [['se_m_comet_punch', 0]],
  scratch: [['se_m_scratch', 0]],
  'tail-whip': [['se_m_tail_whip', 0], ['se_m_tail_whip', 24], ['se_m_tail_whip', 48]],
  'sand-attack': [['se_m_sand_attack', 0]],
  'vine-whip': [['se_m_jump_kick', 0], ['se_m_scratch', 6]],
  ember: [['se_m_ember', 0], ['se_m_ember', 5], ['se_m_flame_wheel', 24]],
  bubble: [0, 14, 28].flatMap(at => [['se_m_bubble', at], ['se_m_bubble2', at + 10]])
}
const music = { 'music-wild': 'mus_vs_wild', 'music-victory': 'mus_victory_wild' }
const cries = ['pidgey', 'rattata', 'bulbasaur', 'charmander', 'squirtle']

const voiceGroups = readFileSync(join(source, 'voice_groups.inc'), 'utf8')
const sampleFiles = Object.fromEntries([...readFileSync(join(source, 'direct_sound_data.inc'), 'utf8')
  .matchAll(/^(\w+)::?.*\n\s*\.incbin "sound\/([^"]+)"/gm)].map(match => [match[1], match[2]]))

const keySplits = readFileSync(join(source, 'keysplit_tables.inc'), 'utf8')

// Drums and some instruments use another voice for each range of keys.
function splitVoice(kind, [group, table], key) {
  if (kind === 'voice_keysplit_all') {
    const voice = readVoice(group, key)
    return { voice, key: voice.key }
  }
  const [, offset, bytes] = keySplits.match(new RegExp(`\\.set ${table}, \\. - (\\d+)([\\s\\S]*)`))
  const index = [...bytes.matchAll(/\.byte (\d+)/g)][key - offset][1]
  return { voice: readVoice(group, Number(index)), key }
}

const voices = new Map()
function resolveVoice(group, index, key) {
  const id = [group, index, key].join()
  if (!voices.has(id)) {
    const { kind, args } = voiceLine(group, index)
    voices.set(id, kind.startsWith('voice_keysplit') ? splitVoice(kind, args, key) : { voice: readVoice(group, index), key })
  }
  return voices.get(id)
}

function voiceLine(group, index) {
  const start = voiceGroups.indexOf(`\n${group}::`)
  if (start < 0) throw new Error('Unknown voice group ' + group)
  const [kind, ...args] = voiceGroups.slice(start).split('\n').map(line => line.trim())
    .filter(line => line.startsWith('voice_'))[index].split(/[\s,]+/)
  return { kind, args: args.map(value => Number.isNaN(Number(value)) ? value : Number(value)) }
}

function readVoice(group, index) {
  const { kind, args } = voiceLine(group, index)
  const [attack, decay, sustain, release] = args.slice(-4)
  const common = { key: args[0], attack, decay, sustain, release }
  // The sound chip has one channel of each of these kinds.
  if (kind.startsWith('voice_square_1')) return { type: 'square', channel: 1, sweep: args[2], duty: args[3], ...common }
  if (kind.startsWith('voice_square_2')) return { type: 'square', channel: 2, sweep: 0, duty: args[2], ...common }
  if (kind.startsWith('voice_noise')) return { type: 'noise', channel: 4, short: args[2] & 1, ...common }
  if (kind.startsWith('voice_programmable_wave')) {
    const file = readFileSync(join(source, 'programmable_wave_samples', args[2].split('_')[1].padStart(2, '0') + '.pcm'))
    return { type: 'wave', channel: 3, data: [...file].flatMap(byte => [byte >> 4, byte & 15]).map(value => value / 7.5 - 1), ...common }
  }
  if (kind !== 'voice_directsound' && kind !== 'voice_directsound_no_resample') throw new Error(`${group} uses ${kind}, which is not supported`)
  const file = readFileSync(join(source, sampleFiles[args[2]]))
  return {
    type: 'sample', fixed: kind.endsWith('no_resample'), ...common,
    frequency: file.readUInt32LE(4) / 1024,
    loop: file[3] & 0xc0 ? file.readUInt32LE(8) : undefined,
    data: new Int8Array(file.buffer, file.byteOffset + 16, file.readUInt32LE(12))
  }
}

const names = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
function noteKey(text) {
  const [, name, sharp, below, octave] = text.match(/^([A-G])([ns])(M?)(\d)$/)
  return names[name] + (sharp === 's' ? 1 : 0) + ((below ? -octave : Number(octave)) + 2) * 12
}

// Returns notes with their start and end in frames, and the track's changes of
// volume and pitch, which also affect notes that already sound. Music has a loop,
// which is played `passes` times.
function readSong(name, passes = 1) {
  const text = readFileSync(join(source, 'songs/midi', name + '.s'), 'utf8')
  const constants = { c_v: 0, mxv: 127, reverb_set: 0 }
  for (const [, key, value] of text.matchAll(/\.equ\s+(\w+),\s*(.+)/g)) constants[key] = value.trim()
  const group = constants[name + '_grp']
  const evaluate = expression => Function(`return ${expression.replace(/[a-z_]\w*/gi, key => `(${constants[key]})`)}`)()
  let framesPerTick = 1
  const tracks = [...text.matchAll(new RegExp(`^(${name}_\\d+:[\\s\\S]*?)\\bFINE\\b`, 'gm'))].map(([, body]) => {
    const lines = body.split('\n').map(line => line.replace(/^\s*\.(byte|word)\s+/, '').trim()).filter(line => line && line[0] !== '@')
    const track = { notes: [], changes: [] }
    const labelFrames = {}
    let frame = 0, voice, shift = 0, command, length, key, velocity = 127
    let wobble = 0, returnTo, pass = 1
    const state = { volume: 127, bend: 0, range: 2, depth: 0, speed: 22 }
    const change = values => {
      Object.assign(state, values)
      if (!state.depth || !state.speed) wobble = 0
      // Vibrato: a triangle wave between -64 and 64.
      const wave = wobble < 64 ? wobble : wobble < 192 ? 128 - wobble : wobble - 256
      track.changes.push({
        frame, volume: state.volume / 127,
        pitch: state.bend / 64 * state.range + (state.depth * wave >> 6) / 16
      })
    }
    const wait = ticks => {
      for (; ticks > 0; ticks--) {
        frame += framesPerTick
        if (!state.depth || !state.speed) continue
        wobble = (wobble + state.speed) % 256
        change({})
      }
    }
    change({})
    for (let at = 0; at < lines.length; at++) {
      if (lines[at].endsWith(':')) {
        labelFrames[lines[at].slice(0, -1)] ??= frame
        continue
      }
      const parts = lines[at].split(',').map(part => part.trim()).filter(Boolean)
      if (/^W\d\d$/.test(parts[0])) {
        wait(Number(parts[0].slice(1)))
        continue
      }
      if (parts[0] === 'GOTO') {
        track.loop ??= { start: labelFrames[lines[at + 1]], end: frame }
        if (pass++ === passes) break
        at = lines.indexOf(lines[at + 1] + ':')
        continue
      }
      if (parts[0] === 'PATT') {
        returnTo = at + 1
        at = lines.indexOf(lines[at + 1] + ':')
        continue
      }
      if (parts[0] === 'PEND') {
        at = returnTo ?? at
        returnTo = undefined
        continue
      }
      // A line without a command repeats the last one with new values. Waits do not count.
      if (/^([A-Z]{3,5}|N\d\d)$/.test(parts[0])) command = parts.shift()
      if (/^(N\d|TIE)/.test(command)) {
        // A tied note sounds until EOT.
        length = command === 'TIE' ? Infinity : Number(command.slice(1))
        for (const part of parts) {
          if (/^v\d/.test(part)) velocity = Number(part.slice(1))
          else if (/^[A-G][ns]/.test(part)) key = noteKey(part)
        }
        const resolved = resolveVoice(group, voice, key)
        track.notes.push({ start: frame, end: frame + length * framesPerTick, name: key, key: resolved.key + shift, velocity: velocity / 127, voice: resolved.voice })
      } else if (command === 'EOT') {
        if (parts[0]) key = noteKey(parts[0])
        const tied = track.notes.findLast(note => note.end === Infinity && note.name === key)
        if (tied) tied.end = frame
      } else if (command === 'TEMPO') framesPerTick = 150 / (evaluate(parts[0]) * 2)
      else if (command === 'KEYSH') shift = evaluate(parts[0])
      else if (command === 'VOICE') voice = Number(parts[0])
      else if (command === 'VOL') change({ volume: evaluate(parts[0]) })
      else if (command === 'BEND') change({ bend: evaluate(parts[0]) })
      else if (command === 'BENDR') change({ range: evaluate(parts[0]) })
      else if (command === 'MOD') change({ depth: evaluate(parts[0]) })
      else if (command === 'LFOS') change({ speed: evaluate(parts[0]) })
      // Left out: pan, because the output is mono, and the faint echo from XCMD.
      else if (!['PAN', 'XCMD'].includes(command)) throw new Error(`${name} uses ${command}, which is not supported`)
    }
    return track
  })
  return shareChannels(tracks)
}

// A new note on a busy channel of the sound chip cuts the old one, but an earlier
// track keeps its channel until its note is released.
function shareChannels(tracks) {
  const busy = {}
  const notes = tracks.flatMap((track, index) => track.notes.map(note => ({ note, track, index })))
    .sort((a, b) => a.note.start - b.note.start || a.index - b.index)
  for (const { note, track, index } of notes) {
    const { channel } = note.voice
    if (!channel) continue
    const last = busy[channel]
    if (last && last.index < index && last.note.end > note.start + 0.01) {
      track.notes.splice(track.notes.indexOf(note), 1)
      continue
    }
    if (last) last.note.cut = note.start
    busy[channel] = { note, index }
  }
  return tracks
}

const noiseRegisters = key => {
  const index = Math.min(59, Math.max(0, key - 21))
  return index < 56 ? { shift: 13 - (index >> 2), ratio: 7 - (index & 3) } : { shift: 0, ratio: 59 - index }
}

// Volume from 0 to 1 at each output sample. Returns undefined when the note is over.
function createEnvelope({ type, attack, decay, sustain, release }) {
  const sampled = type === 'sample'
  // Samples use 256 levels at 60 Hz. The other channels use 16 levels at 64 Hz.
  const step = rate / (sampled ? frameRate : 64)
  let phase = 'attack', level = 0, wait = 0, clock = 0
  const tick = released => {
    if (released && phase !== 'release') [phase, wait] = ['release', release]
    if (sampled) {
      if (phase === 'attack') { level = Math.min(255, level + attack); if (level === 255) phase = 'decay' }
      else if (phase === 'decay') level = Math.max(sustain, level * decay >> 8)
      else level = level * release >> 8
      return
    }
    if (phase === 'attack' && !attack) [phase, level, wait] = ['decay', 15, decay]
    if (phase === 'decay' && !decay) level = sustain
    if (phase === 'release' && !release) level = 0
    if (phase === 'decay' && level <= sustain) return
    if (--wait > 0) return
    level = Math.max(0, level + (phase === 'attack' ? 1 : -1))
    wait = { attack, decay, release }[phase]
    if (phase === 'attack' && level === 15) [phase, wait] = ['decay', decay]
  }
  return released => {
    if (clock-- <= 0) { tick(released); clock += step }
    if (!level && phase !== 'attack') return undefined
    return level / (sampled ? 255 : 15)
  }
}

// Averaging within one sample keeps high notes from turning into false low ones.
const average = value => [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].reduce((sum, part) => sum + value(part), 0) / 8

function createOscillator(voice, key) {
  if (voice.type === 'sample') {
    let position = 0
    return pitch => {
      if (position >= voice.data.length - 1) {
        if (voice.loop === undefined) return undefined
        position = voice.loop + position % 1
      }
      const index = Math.floor(position)
      const value = voice.data[index] + (voice.data[index + 1] - voice.data[index]) * (position - index)
      position += (voice.fixed ? 13379 : voice.frequency * 2 ** ((key + pitch - 60) / 12)) / rate
      return value / 128
    }
  }
  if (voice.type === 'wave') {
    let phase = 0
    return pitch => {
      const step = 220 * 2 ** ((key + pitch - 69) / 12) / rate
      const value = average(part => voice.data[Math.floor((phase + part * step) % 1 * 32)])
      phase = (phase + step) % 1
      return value * 0.35
    }
  }
  if (voice.type === 'square') {
    const width = [0.125, 0.25, 0.5, 0.75][voice.duty]
    const time = voice.sweep >> 4 & 7
    const amount = voice.sweep & 7
    let phase = 0, factor = 1, clock = 0
    return pitch => {
      const start = 2048 - 131072 / (440 * 2 ** ((key + pitch - 69) / 12))
      const register = start * factor
      if (time && amount && ++clock >= time * rate / 128) {
        clock = 0
        factor *= 1 + (voice.sweep & 8 ? -1 : 1) / 2 ** amount
      }
      if (register >= 2047 || register < 0) return undefined
      const step = 131072 / (2048 - register) / rate
      const value = average(part => (phase + part * step) % 1 < width ? 1 : -1)
      phase = (phase + step) % 1
      return value * 0.35
    }
  }
  let bits = voice.short ? 0x7f : 0x7fff, clock = 0
  return pitch => {
    const { shift, ratio } = noiseRegisters(Math.round(key + pitch))
    const steps = 524288 / (ratio || 0.5) / 2 ** (shift + 1) / rate
    // Average everything the fast shift register does within one sample.
    let total = 0, count = 0
    for (clock += steps; clock >= 1; clock--) {
      const bit = (bits ^ bits >> 1) & 1
      bits = bits >> 1 | bit << (voice.short ? 6 : 14)
      total += bits & 1 ? 1 : -1
      count++
    }
    return (count ? total / count : bits & 1 ? 1 : -1) * 0.35
  }
}

// `sampleMix` gets the notes made from recorded samples.
function addSong(mix, tracks, delay = 0, sampleMix = mix) {
  for (const { notes, changes } of tracks) {
    for (const note of notes) {
      const target = note.voice.type === 'sample' ? sampleMix : mix
      const oscillator = createOscillator(note.voice, note.key)
      const envelope = createEnvelope(note.voice)
      const first = Math.round((note.start + delay) / frameRate * rate)
      let at = 0
      for (let i = first; i < mix.length; i++) {
        const frame = i / rate * frameRate - delay
        if (frame >= note.cut) break
        while (changes[at + 1]?.frame <= frame) at++
        const level = envelope(frame >= note.end)
        const value = level === undefined ? undefined : oscillator(changes[at].pitch)
        if (value === undefined) break
        let volume = level * changes[at].volume * note.velocity
        // The wave channel has only five volumes.
        if (note.voice.type === 'wave') volume = Math.floor((Math.round(volume * 15) + 2) / 4) / 4
        target[i] += value * volume
      }
    }
  }
}

function readCry(name) {
  const file = readFileSync(join(source, 'direct_sound_samples/cries', name + '.wav'))
  const data = file.indexOf('data', 36)
  return { frequency: file.readUInt32LE(24), samples: file.subarray(data + 8, data + 8 + file.readUInt32LE(data + 4)) }
}

// A fainting Pokémon gives a lower cry that fades out.
function addCry(mix, name, semitones = 0, fade = false) {
  const { frequency, samples } = readCry(name)
  const step = frequency * 2 ** (semitones / 12) / rate
  for (let i = 0; i * step < samples.length - 1; i++) {
    const index = Math.floor(i * step)
    const value = samples[index] + (samples[index + 1] - samples[index]) * (i * step - index)
    mix[i] += (value - 128) / 128 * (fade ? 1 - i * step / samples.length : 1)
  }
}

// Not from FireRed: a thud, a wet squelch and some drips.
function addSplat(mix) {
  let seed = 2027
  const random = () => (seed = seed * 48271 % 2147483647) / 2147483647
  let low = 0, band = 0, held = 0
  const drips = Array.from({ length: 13 }, (_, i) => ({ at: 0.45 + i * 0.1 + random() * 0.12, pitch: 350 + random() * 500 }))
  for (let i = 0; i < 2.2 * rate; i++) {
    const time = i / rate
    // A lower sample rate keeps it close to the other sounds.
    if (i % 2 === 0) {
      const noise = random() * 2 - 1
      const thud = Math.sin(2 * Math.PI * (45 * time + 5 * (1 - Math.exp(-time * 18)))) * Math.exp(-time * 13)
      // A resonant filter that wobbles makes the noise sound wet.
      const center = 500 + 900 * Math.exp(-time * 5) + 350 * Math.sin(time * 75 + Math.sin(time * 31) * 3)
      const f = 2 * Math.sin(Math.PI * center / (rate / 2))
      low += f * band
      band += f * (noise - low - 0.22 * band)
      const squelch = band * Math.exp(-time * 5.5) * (0.6 + 0.4 * Math.sin(time * 95 + Math.sin(time * 40) * 2))
      held = Math.tanh(thud * 1.6 + noise * Math.exp(-time * 45) * 0.6 + squelch * 1.4)
    }
    mix[i] += held
    for (const drip of drips) {
      const age = time - drip.at
      if (age > 0 && age < 0.07) {
        mix[i] += Math.sin(2 * Math.PI * (drip.pitch * age + drip.pitch * 9 * age * age)) * Math.exp(-age * 45) * 0.3 * Math.exp(-time * 0.6)
      }
    }
  }
}

// Returns the gain that makes the loudest tenth of a second equally loud in every sound.
function findGain(mix) {
  const part = rate / 10
  let peak = 0, loudest = 0
  for (let start = 0; start < mix.length; start += part / 2) {
    let sum = 0
    for (const value of mix.subarray(start, start + part)) {
      peak = Math.max(peak, Math.abs(value))
      sum += value * value
    }
    loudest = Math.max(loudest, Math.sqrt(sum / part))
  }
  return Math.min(0.95 / peak, 0.25 / loudest)
}

// MP3 decoders may add a few milliseconds at the start. The music therefore goes on
// for a while after the loop, and the parts around both loop points are identical.
function writeMusic(name, song) {
  const tracks = readSong(song, 2)
  const loop = tracks[0].loop
  if (!loop) throw new Error(song + ' does not loop. Add it to `effects` instead')
  if (tracks.some(track => Math.abs(track.loop.start - loop.start) + Math.abs(track.loop.end - loop.end) > 0.01)) throw new Error(song + ' has tracks with different loops')
  // Starting the loop late includes the tail of its last notes.
  const start = Math.round((loop.start / frameRate + 1) * rate)
  const end = Math.round((loop.end / frameRate + 1) * rate)
  const margin = Math.round(rate / 5)
  const mix = new Float64Array(end + margin)
  const samples = new Float64Array(mix.length)
  addSong(mix, tracks, 0, samples)
  // The engine's echo: what played 6 and 7 frames ago, at reverb level 50.
  const ago = [6, 7].map(frames => Math.round(frames / frameRate * rate))
  for (let i = 0; i < mix.length; i++) {
    samples[i] += ((samples[i - ago[0]] ?? 0) + (samples[i - ago[1]] ?? 0)) * 50 / 256
    mix[i] += samples[i]
  }
  for (let i = -margin; i < margin; i++) {
    const blend = Math.min(1, (i + margin) / (margin / 2))
    mix[end + i] = mix[end + i] * (1 - blend) + mix[start + i] * blend
  }
  const gain = findGain(mix)
  const encoder = new Mp3Encoder(1, rate, 64)
  const pcm = Int16Array.from(mix, value => Math.round(value * gain * 32767))
  const file = Buffer.concat([encoder.encodeBuffer(pcm), encoder.flush()].map(part => Buffer.from(part)))
  writeFileSync(join(output, name + '.mp3'), file)
  console.log(`${name}: loop [${start}, ${end}], ${(mix.length / rate).toFixed(1)} s, ${Math.round(file.length / 1024)} KB`)
}

// 8-bit mono WAV, like the GBA's own sound.
function write(name, fill) {
  const mix = new Float64Array(maxSeconds * rate)
  fill(mix)
  const peak = mix.reduce((max, value) => Math.max(max, Math.abs(value)), 0)
  if (!peak) throw new Error(name + ' is silent')
  let length = mix.length
  while (Math.abs(mix[length - 1]) < peak * 0.01) length--
  const gain = findGain(mix.subarray(0, length))
  const wav = Buffer.alloc(44 + length)
  wav.write('RIFF', 0)
  wav.writeUInt32LE(36 + length, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate, 28)
  wav.writeUInt16LE(1, 32)
  wav.writeUInt16LE(8, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(length, 40)
  for (let i = 0; i < length; i++) wav[44 + i] = 128 + Math.round(mix[i] * gain * 127)
  writeFileSync(join(output, name + '.wav'), wav)
  console.log(`${name}: ${(length / rate).toFixed(2)} s`)
}

const jobs = { splat: () => write('splat', addSplat) }
for (const [name, parts] of Object.entries(effects)) {
  jobs[name] = () => write(name, mix => parts.forEach(([song, delay]) => addSong(mix, readSong(song), delay)))
}
for (const name of cries) {
  jobs['cry-' + name] = () => write('cry-' + name, mix => addCry(mix, name))
  jobs[`cry-${name}-faint`] = () => write(`cry-${name}-faint`, mix => addCry(mix, name, (14440 - 15360) / 256, true))
}
for (const [name, song] of Object.entries(music)) jobs[name] = () => writeMusic(name, song)

const wanted = process.argv.slice(2)
const unknown = wanted.filter(name => !Object.hasOwn(jobs, name))
if (unknown.length) throw new Error(`Unknown: ${unknown.join(', ')}. Known: ${Object.keys(jobs).join(', ')}`)
mkdirSync(output, { recursive: true })
for (const name of wanted.length ? wanted : Object.keys(jobs)) jobs[name]()
