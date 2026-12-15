// Build, check and preview character art: walking sheets, talking portraits and figures.
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createImage, pixel, readPng, writePng } from './png.mjs'

const CELL = 32
// Each kind of art has its own cell size and layout, recognized by the image size.
const KINDS = {
  sheet: { width: 32, height: 32, columns: 3, rows: 4 },
  portrait: { width: 64, height: 64, columns: 3, rows: 1 },
  figure: { width: 64, height: 96, columns: 1, rows: 1 }
}
const MOUTHS = ['closed', 'half', 'open']
const VIEWS = ['down', 'left', 'right', 'up']
const POSES = ['stepA', 'idle', 'stepB']

const lines = text => text.split('\n').map(line => line.trim()).filter(Boolean)
const mirror = strip => strip.map(row => [...row].reverse().join(''))

// Helpers handed to each character file. A strip is an array of strings, one
// palette letter per pixel and '.' for transparent.
const helpers = {
  mirror,
  // Parse ASCII art. Every row must have the same width, which catches typos early.
  strip(text) {
    const rows = lines(text)
    const bad = rows.find(row => row.length !== rows[0].length)
    if (bad) throw new Error(`Row "${bad}" is ${bad.length} wide, expected ${rows[0].length}`)
    return rows
  },
  // Parse the left half of symmetric art and mirror it.
  half: text => helpers.strip(text).map(row => row + [...row].reverse().join('')),
  grid: (width = CELL, height = CELL) => Array.from({ length: height }, () => Array(width).fill('.')),
  // Draw a strip with its top-left corner at (x, y). Later strips cover earlier ones.
  put(grid, strip, x, y) {
    strip.forEach((row, j) => [...row].forEach((letter, i) => {
      if (letter === '.') return
      if (grid[y + j]?.[x + i] === undefined) throw new Error(`Pixel outside the cell at (${x + i}, ${y + j})`)
      grid[y + j][x + i] = letter
    }))
  },
  // Draw a one-pixel line through the points. Parts outside the cell are cropped.
  line(grid, points, letter) {
    for (let i = 1; i < points.length; i++) {
      const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]]
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
      for (let n = 0; n <= steps; n++) {
        const x = Math.round(x0 + (x1 - x0) * n / steps), y = Math.round(y0 + (y1 - y0) * n / steps)
        if (grid[y]?.[x] !== undefined) grid[y][x] = letter
      }
    }
  },
  // Fill a closed shape and optionally outline it. `smooth` rounds the corners.
  // `over` limits the shape to existing letters, which is useful for shading.
  shape(grid, points, { fill, stroke, smooth = false, over } = {}) {
    const path = smooth ? points.flatMap((_, i) => {
      const [a, b, c, d] = [-1, 0, 1, 2].map(n => points[(i + n + points.length) % points.length])
      return Array.from({ length: 8 }, (_, n) => [0, 1].map(k => {
        const t = n / 8
        return (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2
          + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) / 2
      }))
    }) : points
    if (fill) grid.forEach((row, y) => row.forEach((letter, x) => {
      let inside = false
      path.forEach(([x1, y1], i) => {
        const [x0, y0] = path[(i + path.length - 1) % path.length]
        if ((y0 > y) !== (y1 > y) && x < (x1 - x0) * (y - y0) / (y1 - y0) + x0) inside = !inside
      })
      if (inside && (!over || over.includes(letter))) row[x] = fill
    }))
    if (stroke) helpers.line(grid, [...path, path[0]], stroke)
  }
}

async function build(source, output, kind = 'sheet') {
  if (!KINDS[kind]) throw new Error(`Unknown kind "${kind}". Use ${Object.keys(KINDS).join(', ')}`)
  const character = (await import(pathToFileURL(resolve(source)))).default(helpers)
  const { palette } = character
  const { width, height, columns, rows } = KINDS[kind]
  const draw = {
    sheet: (column, row) => character.frame(VIEWS[row], POSES[column]),
    portrait: column => character.portrait(MOUTHS[column]),
    figure: () => character.figure()
  }[kind]
  const image = createImage(width * columns, height * rows)
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    draw(column, row).forEach((letters, y) => letters.forEach((letter, x) => {
      if (letter === '.') return
      if (!palette[letter]) throw new Error(`Letter "${letter}" is missing from the palette (${kind}, column ${column + 1}, row ${row + 1})`)
      pixel(image, column * width + x, row * height + y).set([...palette[letter], 255])
    }))
  }
  writePng(output, image)
  console.log('Wrote', output)
}

const kindOf = image => Object.keys(KINDS).find(kind => {
  const { width, height, columns, rows } = KINDS[kind]
  return image.width === width * columns && image.height === height * rows
})

function check(path) {
  const image = readPng(path)
  const errors = [], warnings = [], colors = new Set()
  const kind = kindOf(image)
  if (!kind) {
    console.log(`${path}\n  ERROR size is ${image.width} x ${image.height}, expected 96 x 128 (sheet), 192 x 64 (portrait) or 64 x 96 (figure)`)
    return false
  }
  const { width, height } = KINDS[kind]
  const [rowNames, columnNames] = { sheet: [VIEWS, POSES], portrait: [['mouth'], MOUTHS], figure: [['figure'], ['full']] }[kind]
  let partial = 0
  const report = rowNames.map((view, row) => {
    const cells = columnNames.map((pose, column) => {
      let left = width, right = -1, top = height, bottom = -1, key = ''
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const rgba = pixel(image, column * width + x, row * height + y)
        if (!rgba[3]) { key += '.'; continue }
        if (rgba[3] < 255) partial++
        const color = rgba.toString('hex')
        key += color
        colors.add(color)
        left = Math.min(left, x); right = Math.max(right, x)
        top = Math.min(top, y); bottom = Math.max(bottom, y)
      }
      if (right < 0) errors.push(`${view} ${pose} is empty`)
      else {
        if (bottom !== height - 1) warnings.push(`${view} ${pose} ends at y ${bottom}, so it floats above y ${height - 1}`)
        if (kind !== 'portrait' && (!left || right === width - 1)) warnings.push(`${view} ${pose} touches the side of its cell and may be clipped`)
      }
      return { key, text: `${pose} x${left}-${right} y${top}-${bottom}` }
    })
    if (new Set(cells.map(cell => cell.key)).size < cells.length) errors.push(`${view} has identical frames`)
    return `  ${view.padEnd(5)} ${cells.map(cell => cell.text).join(' | ')}`
  })
  if (kind === 'portrait') {
    // Only the mouth should change. Anything else makes the whole face jitter.
    let top = height, bottom = -1
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if ([1, 2].every(column => pixel(image, x, y).equals(pixel(image, column * width + x, y)))) continue
      top = Math.min(top, y); bottom = Math.max(bottom, y)
    }
    if (bottom - top > 15) warnings.push(`the frames differ from y ${top} to y ${bottom}, so more than the mouth moves`)
  }
  if (partial) warnings.push(`${partial} pixels are semi-transparent, which blurs the pixel edges`)
  console.log(`${path}  ${kind}, ${colors.size} colors\n${report.join('\n')}`)
  errors.forEach(text => console.log('  ERROR', text))
  warnings.forEach(text => console.log('  WARN ', text))
  if (!errors.length && !warnings.length) console.log('  OK')
  return !errors.length
}

// Enlarge with nearest-neighbor on gray, with red lines between the cells.
function preview(path, output, scale = 8) {
  const image = readPng(path)
  const { width, height } = KINDS[kindOf(image)] ?? image
  const large = createImage(image.width * scale, image.height * scale)
  for (let y = 0; y < large.height; y++) for (let x = 0; x < large.width; x++) {
    const line = x % (width * scale) === 0 || y % (height * scale) === 0
    const [r, g, b, a] = pixel(image, Math.floor(x / scale), Math.floor(y / scale))
    const blend = value => Math.round((value * a + 200 * (255 - a)) / 255)
    pixel(large, x, y).set(line ? [255, 0, 0, 255] : [blend(r), blend(g), blend(b), 255])
  }
  writePng(output, large)
  console.log('Wrote', output)
}

const [command, ...args] = process.argv.slice(2)
if (command === 'build' && (args.length === 2 || args.length === 3)) await build(...args)
else if (command === 'check' && args.length) process.exitCode = args.map(check).every(Boolean) ? 0 : 1
else if (command === 'preview' && args.length === 2) preview(...args)
else {
  console.error('Usage: sprite.mjs build <character.mjs> <out.png> [sheet|portrait|figure] | check <sheet.png...> | preview <sheet.png> <out.png>')
  process.exitCode = 2
}
