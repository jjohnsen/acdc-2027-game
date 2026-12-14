import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readTiles, atlasPng } from './firered-png.mjs'

export const tiled = { version: '1.10', tiledversion: '1.12.2', tilewidth: 16, tileheight: 16 }
export const z = value => ({ name: 'z', type: 'int', value })
const columns = 32
const primaryCount = 640

function readSet(dir) {
  const meta = readFileSync(join(dir, 'metatiles.bin'))
  const attrs = readFileSync(join(dir, 'metatile_attributes.bin'))
  if (meta.length % 16 || attrs.length * 4 !== meta.length) throw new Error('Invalid metatile table in ' + dir)
  return { dir, meta, attrs, count: meta.length / 16, tiles: readTiles(join(dir, 'tiles.png')) }
}

function palette(dir, index) {
  const path = join(dir, 'palettes', String(index).padStart(2, '0') + '.pal')
  const lines = readFileSync(path, 'utf8').trim().split(/\r?\n/)
  const colors = lines.slice(3).map(line => line.trim().split(/\s+/).map(Number))
  if (lines[0] !== 'JASC-PAL' || colors.length !== 16 ||
    colors.some(c => c.length !== 3 || c.some(n => !Number.isInteger(n) || n < 0 || n > 255))) {
    throw new Error('Invalid palette ' + path)
  }
  return colors.map(rgb => [...rgb, 255])
}

export function buildAtlas(data, layout, blocks, id, name, prior) {
  const indoor = layout.primary_tileset === 'gTileset_Building'
  const primary = readSet(join(data, 'tilesets/primary', indoor ? 'building' : 'general'))
  const folder = join(data, 'tilesets/secondary')
  const normalize = s => s.replaceAll('_', '').toLowerCase()
  const key = normalize(layout.secondary_tileset.slice('gTileset_'.length))
  const match = readdirSync(folder).filter(dir => normalize(dir) === key)
  if (match.length !== 1) throw new Error('Cannot resolve ' + layout.secondary_tileset)
  const secondary = readSet(join(folder, match[0]))
  if (primary.count !== primaryCount || primary.tiles.length !== primaryCount || secondary.count > 384) {
    throw new Error('Unexpected primary or secondary tileset size')
  }
  const palettes = Array.from({ length: 13 }, (_, i) => palette(i < 7 ? primary.dir : secondary.dir, i))
  const tiles = [...primary.tiles, ...secondary.tiles]
  const count = primaryCount + secondary.count
  const used = new Set(blocks.map(block => block & 1023))
  if (Math.max(...used) >= count) throw new Error('Map refers to an unknown metatile')

  // Reserve the last two cells for collision, keeping existing Viridian IDs
  // when the last metatile in the source bank is unused.
  const offset = Math.ceil(Math.max(count, Math.max(...used) + 3) / columns) * columns
  const overlay = offset * 2 - 2
  const tilecount = offset * 2 + (indoor ? 0 : columns)
  const imagewidth = columns * 16
  const imageheight = tilecount / columns * 16
  const pixels = Buffer.alloc(imagewidth * imageheight * 4)
  function pixelIndex(slot, x, y) {
    return ((Math.floor(slot / columns) * 16 + y) * imagewidth + slot % columns * 16 + x) * 4
  }

  function draw(meta, index, plane, slot) {
    let visible = false
    for (let q = 0; q < 4; q++) {
      const ref = meta.readUInt16LE(index * 16 + plane * 8 + q * 2)
      const tile = tiles[ref & 1023]
      const colors = palettes[ref >>> 12]
      if (!tile || !colors) throw new Error('Missing graphics or palette for tile reference ' + ref)
      const flip = (ref & 1024 ? 7 : 0) | (ref & 2048 ? 56 : 0)
      for (let i = 0; i < 64; i++) {
        const color = tile[i ^ flip]
        if (!color) continue
        visible = true
        pixels.set(colors[color], pixelIndex(slot, (q % 2) * 8 + i % 8, (q >> 1) * 8 + (i >> 3)))
      }
    }
    return visible
  }

  const metadata = []
  const tops = new Map()
  for (let n = 0; n < count; n++) {
    // Building includes metatiles that require other interiors’ secondary graphics.
    if (indoor && n < primaryCount && !used.has(n)) continue
    const set = n < primaryCount ? primary : secondary
    const index = n % primaryCount
    draw(set.meta, index, 0, n)
    const top = offset + n
    if (top >= overlay || !draw(set.meta, index, 1, top) || !used.has(n)) continue
    // field_camera.c draws COVERED on the middle plane and NORMAL/SPLIT above actors.
    const covered = (set.attrs.readUInt32LE(index * 4) >>> 29 & 3) === 1
    tops.set(n, covered ? 'Details' : 'Foreground')
    if (!covered) metadata.push({ id: top, properties: [z(1)] })
  }
  if (!indoor) {
    // InitTilesetAnim_General swaps four tiles starting at graphics index 508.
    const animation = []
    for (let i = 0; i < 5; i++) {
      const frame = readTiles(join(primary.dir, 'anim/flower', i + '.png'))
      if (frame.length !== 4) throw new Error('Invalid flower frame')
      tiles.splice(508, 4, ...frame)
      const tileid = offset * 2 + i
      draw(primary.meta, 4, 1, tileid)
      animation.push({ tileid, duration: 267 })
    }
    metadata.push({ id: offset + 4, animation })
  }
  for (let i = 0; i < 256; i++) pixels.set([255, 0, 0, 255], pixelIndex(overlay, i % 16, i >> 4))
  const solid = { name: 'collision', type: 'bool', value: true }
  metadata.push(
    { id: overlay, properties: [solid, { name: 'runtimeTile', type: 'int', value: overlay + 1 }, z(1)] },
    { id: overlay + 1, properties: [solid, z(1)] }
  )
  const tileset = {
    ...tiled, type: 'tileset', name, columns, tilecount, margin: 0, spacing: 0,
    image: '../assets/' + id + '.png', imagewidth, imageheight, tiles: metadata.sort((a, b) => a.id - b.id)
  }
  return { tileset, offset, overlay, tops, png: atlasPng(imagewidth, imageheight, pixels, prior) }
}
