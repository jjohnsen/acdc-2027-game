import type { RpgClientEngine } from '@rpgjs/client'

// Files in public/sounds/, made by acdc-map-studio/scripts/import-battle-sounds.mjs.
const effects = [
    'select', 'encounter', 'send-out', 'flee', 'faint', 'failure', 'low-hp', 'stat-down', 'splat',
    'hit-normal', 'hit-strong', 'hit-weak',
    'tackle', 'scratch', 'tail-whip', 'sand-attack', 'vine-whip', 'ember', 'bubble'
]
const pokemon = ['pidgey', 'rattata', 'bulbasaur', 'charmander', 'squirtle']

const soundId = (name: string) => 'battle-' + name

// Registered with the client module, so they are loaded before the first battle.
export const battleSounds = [...effects, ...pokemon.flatMap(name => [`cry-${name}`, `cry-${name}-faint`])]
    .map(name => ({ id: soundId(name), src: `sounds/${name}.wav` }))
    .concat(['music-wild', 'music-victory'].map(name => ({ id: soundId(name), src: `sounds/${name}.mp3` })))

// Starts a sound and returns its length in milliseconds.
export function playBattleSound(engine: RpgClientEngine, name: string, volume = 0.5): number {
    const id = soundId(name)
    void engine.playSound(id, { volume })
    return (engine.getSound(id)?.duration?.() ?? 0) * 1000
}

// The music has an intro, and then repeats the part between these sample numbers.
const musicRate = 22050
const musicLoops = {
    wild: [314146, 1015176],
    victory: [63582, 367362]
}

// Starts a song and returns a function that fades it out.
export function playBattleMusic(engine: RpgClientEngine, name: keyof typeof musicLoops, volume = 0.25): (fadeMs?: number) => void {
    const howl = engine.getSound(soundId('music-' + name))
    if (!howl) return () => {}
    const [start, end] = musicLoops[name].map(sample => sample / musicRate * 1000)
    // RPGJS creates the Howl without sprites, and Howler has no method to add one.
    howl._sprite.song = [start, end - start, true]
    const id = howl.play('song')
    howl.volume(volume, id)
    // Go back for the intro. Howler reads 0 as "from the start of the sprite".
    howl.seek(0.001, id)
    let fading = false
    return (fadeMs = 0) => {
        if (!fadeMs) return howl.stop(id)
        if (fading) return
        fading = true
        howl.once('fade', () => howl.stop(id), id)
        howl.fade(volume, 0, fadeMs, id)
    }
}

// FireRed uses the attacker's cry for Growl.
export const moveSound = (move: string, attacker?: string) =>
    move === 'growl' ? `cry-${attacker}` : move.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
