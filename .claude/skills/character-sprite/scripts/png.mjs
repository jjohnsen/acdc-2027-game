// Minimal PNG reader and writer for 8-bit RGB and RGBA images. No dependencies.
import { readFileSync, writeFileSync } from 'node:fs'
import { crc32, deflateSync, inflateSync } from 'node:zlib'

export function readPng(path) {
  const file = readFileSync(path)
  if (file.toString('latin1', 1, 4) !== 'PNG') throw new Error(path + ' is not a PNG')
  const parts = []
  let width, height, channels
  for (let at = 8; at < file.length;) {
    const size = file.readUInt32BE(at)
    const type = file.toString('latin1', at + 4, at + 8)
    const body = file.subarray(at + 8, at + 8 + size)
    if (type === 'IHDR') {
      width = body.readUInt32BE(0)
      height = body.readUInt32BE(4)
      channels = { 2: 3, 6: 4 }[body[9]]
      if (body[8] !== 8 || !channels || body[12]) throw new Error(path + ' must be a non-interlaced 8-bit RGB or RGBA PNG')
    }
    if (type === 'IDAT') parts.push(body)
    at += size + 12
  }
  const raw = inflateSync(Buffer.concat(parts))
  const stride = width * channels
  const bytes = Buffer.alloc(stride * height)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? bytes[y * stride + x - channels] : 0
      const b = y ? bytes[(y - 1) * stride + x] : 0
      const c = y && x >= channels ? bytes[(y - 1) * stride + x - channels] : 0
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c)
      const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      bytes[y * stride + x] = raw[y * (stride + 1) + 1 + x] + [0, a, b, (a + b) >> 1, paeth][filter]
    }
  }
  const image = createImage(width, height)
  for (let i = 0; i < width * height; i++) {
    for (let k = 0; k < 4; k++) image.data[i * 4 + k] = k < channels ? bytes[i * channels + k] : 255
  }
  return image
}

export function createImage(width, height) {
  return { width, height, data: Buffer.alloc(width * height * 4) }
}

export function pixel(image, x, y) {
  return image.data.subarray((y * image.width + x) * 4, (y * image.width + x) * 4 + 4)
}

export function writePng(path, { width, height, data }) {
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) data.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4)
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header.set([8, 6, 0, 0, 0], 8)
  const chunk = (type, body) => {
    const out = Buffer.alloc(body.length + 12)
    out.writeUInt32BE(body.length, 0)
    out.write(type, 4, 'latin1')
    body.copy(out, 8)
    out.writeUInt32BE(crc32(out.subarray(4, body.length + 8)), body.length + 8)
    return out
  }
  writeFileSync(path, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]))
}
