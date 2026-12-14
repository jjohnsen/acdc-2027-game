import { readFileSync } from 'node:fs'
import { crc32, deflateSync, inflateSync } from 'node:zlib'

const signature = Buffer.from('89504e470d0a1a0a', 'hex')

// The reference sheets are non-interlaced, unfiltered indexed PNGs. Keep the
// indices intact, since each 8x8 tile selects its own external JASC palette.
function readPng(bytes, width, height, depth, type) {
  if (!bytes.subarray(0, 8).equals(signature)) throw new Error('Invalid PNG signature')
  const parts = []
  for (let pos = 8; pos < bytes.length;) {
    const end = pos + 8 + bytes.readUInt32BE(pos)
    const tag = bytes.toString('ascii', pos + 4, pos + 8)
    if (end + 4 > bytes.length || crc32(bytes.subarray(pos + 4, end)) !== bytes.readUInt32BE(end)) {
      throw new Error('Invalid PNG chunk ' + tag)
    }
    if (tag === 'IHDR' && (bytes.readUInt32BE(pos + 8) !== width || bytes.readUInt32BE(pos + 12) !== height ||
      bytes[pos + 16] !== depth || bytes[pos + 17] !== type || bytes[pos + 20] !== 0)) {
      throw new Error('Unexpected PNG dimensions, depth or color type')
    }
    if (tag === 'IDAT') parts.push(bytes.subarray(pos + 8, end))
    pos = end + 4
    if (tag === 'IEND') break
  }
  const stride = 1 + width * (type === 3 ? depth / 8 : 4)
  const rows = inflateSync(Buffer.concat(parts), { maxOutputLength: stride * height })
  if (rows.length !== stride * height) throw new Error('Incomplete PNG')
  for (let i = 0; i < rows.length; i += stride) {
    if (rows[i]) throw new Error('Expected unfiltered FireRed PNG rows')
  }
  return rows
}

export function readTiles(path) {
  const png = readFileSync(path)
  const width = png.readUInt32BE(16)
  const height = png.readUInt32BE(20)
  if (!width || !height || width % 8 || height % 8 || width * height > 1024 * 64) {
    throw new Error('Invalid tilesheet size in ' + path)
  }
  const rows = readPng(png, width, height, 4, 3)
  const tiles = []
  for (let ty = 0; ty < height; ty += 8) {
    for (let tx = 0; tx < width; tx += 8) {
      const tile = Buffer.alloc(64)
      for (let i = 0; i < 64; i++) {
        const byte = rows[(ty + (i >> 3)) * (1 + width / 2) + 1 + (tx >> 1) + ((i & 7) >> 1)]
        tile[i] = i & 1 ? byte & 15 : byte >> 4
      }
      tiles.push(tile)
    }
  }
  return tiles
}

function chunk(tag, data) {
  const buf = Buffer.alloc(data.length + 12)
  buf.writeUInt32BE(data.length)
  buf.write(tag, 4)
  data.copy(buf, 8)
  buf.writeUInt32BE(crc32(buf.subarray(4, -4)), buf.length - 4)
  return buf
}

export function atlasPng(width, height, pixels, prior) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header.set([8, 6], 8)
  const stride = width * 4
  const rows = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    pixels.copy(rows, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  // Keep an equivalent existing atlas even when its encoder differs.
  if (prior) {
    try {
      if (readPng(prior, width, height, 8, 6).equals(rows)) return prior
    } catch {
      // A different format or damaged atlas counts as a pending replacement.
    }
  }
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))])
}
