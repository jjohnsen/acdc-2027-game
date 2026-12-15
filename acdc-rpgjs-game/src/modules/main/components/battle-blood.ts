// Cartoon blood on a 240 x 112 pixel canvas, the battle scene without its text box.
const width = 240
const height = 112
const colors = ['#5c0008', '#8f0610', '#c00d18', '#e3252c']

const random = (min: number, max: number) => min + Math.random() * (max - min)

export function createBlood() {
    const element = document.createElement('canvas')
    element.className = 'battle-blood'
    element.width = width
    element.height = height
    const context = element.getContext('2d')!
    let frame = 0

    // Stay on whole pixels, so it looks like the rest of the game.
    function blob(x: number, y: number, radius: number, color: string) {
        context.fillStyle = color
        for (let row = -radius; row <= radius; row++) {
            const half = Math.floor(Math.sqrt(radius * radius - row * row))
            context.fillRect(Math.round(x) - half, Math.round(y) + row, half * 2 + 1, 1)
        }
    }

    // A ragged stain: one large blob with smaller ones at its edge.
    function stain(x: number, y: number, radius: number, color: string) {
        blob(x, y, radius, color)
        for (let i = 0; i < radius * 2; i++) {
            const angle = random(0, Math.PI * 2)
            const distance = radius * random(0.7, 1.5)
            blob(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, Math.floor(random(0, radius / 2)), color)
        }
    }

    // Burst from a point. Drops fly, land as stains, and the large ones run down.
    function splatter(x: number, y: number) {
        const drops = Array.from({ length: 170 }, () => {
            const angle = random(0, Math.PI * 2)
            const speed = random(0.5, 6)
            return {
                x, y, speedX: Math.cos(angle) * speed * 1.4, speedY: Math.sin(angle) * speed - 1.5,
                life: random(8, 34), radius: Math.floor(random(0, 3.2) ** 2 / 1.6), color: colors[Math.floor(random(0, colors.length))]
            }
        })
        const runs: { x: number, y: number, start: number, end: number, speed: number, color: string }[] = []
        for (let i = 0; i < 14; i++) stain(x + random(-18, 18), y + random(-12, 20), Math.floor(random(3, 9)), colors[i % colors.length])

        const step = () => {
            for (const drop of drops) {
                if (drop.life <= 0) continue
                drop.x += drop.speedX
                drop.y += drop.speedY
                drop.speedY += 0.16
                if (--drop.life > 0) continue
                drop.life = 0
                stain(drop.x, drop.y, drop.radius, drop.color)
                if (drop.radius > 2) runs.push({ x: drop.x, y: drop.y, start: drop.y, end: drop.y + random(8, 45), speed: random(0.1, 0.5), color: drop.color })
            }
            for (const run of runs) {
                if (run.y >= run.end) continue
                run.y += run.speed
                // Wide at the stain, thin in the middle, with a drop at the end.
                const done = (run.y - run.start) / (run.end - run.start)
                context.fillStyle = run.color
                context.fillRect(Math.round(run.x) - (done < 0.4 ? 1 : 0), Math.round(run.y), done < 0.4 ? 3 : 2, 1)
                if (run.y + run.speed >= run.end) blob(run.x, run.y, 1, run.color)
            }
            if (drops.some(drop => drop.life > 0) || runs.some(run => run.y < run.end)) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
    }

    return { element, splatter, stop: () => cancelAnimationFrame(frame) }
}
