// Graphics with a talking portrait in public/portraits/<id>.png.
// Each PNG is 192 x 64 with three frames: mouth closed, half open and open.
export const talkingPortraits = ['it-consultant', 'thoms.s', 'scott-durow', 'ulrikke-akerbaek', 'marius-b', 'ragnhild-baumann', 'carlos-briceno', 'town-guide-tom', 'jaj']

export const portraitId = (graphic: string) => `${graphic}-portrait`

// The dialogue `face` option for a graphic, or undefined if it has no portrait.
export function talkingFace(graphic: string) {
    return talkingPortraits.includes(graphic) ? { id: portraitId(graphic), expression: 'talk' } : undefined
}

// `showText` options for lines Oak says outside his own NPC event.
export const professorOak = { speaker: 'Professor Oak', face: talkingFace('thoms.s') }

// Times are in 1/120 second. The last frame only marks the end of the loop.
export const portraitSheets = talkingPortraits.map(graphic => ({
    id: portraitId(graphic),
    image: `portraits/${graphic}.png`,
    framesWidth: 3,
    framesHeight: 1,
    textures: {
        talk: {
            animations: () => [[0, 1, 2, 1, 0].map((frameX, index) => ({ time: index * 12, frameX, frameY: 0 }))]
        }
    }
}))
