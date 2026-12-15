// Convert FireRed battle pictures to transparent PNGs in the game's public/battle/.
// Usage: node scripts/import-battle-art.mjs pidgey/front bulbasaur/back ...
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { atlasPng, readTiles } from './firered-png.mjs'

const root = join(import.meta.dirname, '..')
const graphics = join(root, 'reference/pokefirered/graphics')
const output = join(root, '../acdc-rpgjs-game/public/battle')

const readPalette = path => readFileSync(path, 'utf8').trim().split(/\r?\n/).slice(3)
  .map(line => line.trim().split(/\s+/).map(Number))

// `cells` gives the tile, 16-color palette offset and mirroring of each 8 x 8 cell.
function draw(name, columns, rows, palette, transparent, cells) {
  const pixels = Buffer.alloc(columns * rows * 64 * 4)
  cells.forEach(({ tile, offset = 0, flipX, flipY }, cell) => {
    for (let i = 0; i < 64; i++) {
      const color = tile[i ^ (flipX ? 7 : 0) ^ (flipY ? 56 : 0)]
      if (!color && transparent) continue
      const x = cell % columns * 8 + (i & 7)
      const y = Math.floor(cell / columns) * 8 + (i >> 3)
      pixels.set([...palette[offset + color], 255], (y * columns * 8 + x) * 4)
    }
  })
  writeFileSync(join(output, name + '.png'), atlasPng(columns * 8, rows * 8, pixels))
}

mkdirSync(output, { recursive: true })
for (const picture of process.argv.slice(2)) {
  const [species, side] = picture.split('/')
  const tiles = readTiles(join(graphics, 'pokemon', species, side + '.png'))
  const palette = readPalette(join(graphics, 'pokemon', species, 'normal.pal'))
  draw(`${species}-${side}`, 8, 8, palette, true, tiles.map(tile => ({ tile })))
}

// The grass background above the text box: 30 x 14 cells of a 32-cell wide tilemap.
const grass = join(graphics, 'battle_terrain/grass')
const tiles = readTiles(join(grass, 'terrain.png'))
const map = readFileSync(join(grass, 'terrain.bin'))
draw('grass', 30, 14, readPalette(join(grass, 'terrain.pal')), false, Array.from({ length: 30 * 14 }, (_, cell) => {
  const entry = map.readUInt16LE((Math.floor(cell / 30) * 32 + cell % 30) * 2)
  // Battle backgrounds use palettes 2 to 4.
  return { tile: tiles[entry & 1023], offset: ((entry >> 12) - 2) * 16, flipX: entry & 1024, flipY: entry & 2048 }
}))
