// Jaj: short sandy quiff, blue eyes, stubble, big grin, charcoal crew neck, dark jeans,
// and a black lanyard with an ID card.
// Only portrait and figure; the walking sheet is hand-drawn in public/spritesheets/jaj.png.
export default ({ strip, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [32, 28, 34], // outline
    h: [138, 94, 50], // hair shadow
    H: [192, 144, 76], // hair
    L: [226, 182, 108], // hair highlight
    s: [226, 170, 124], // skin shadow
    S: [250, 203, 158], // skin
    t: [214, 172, 136], // stubble
    W: [248, 248, 248], // white
    E: [92, 128, 168], // eyes
    T: [62, 62, 66], // t-shirt
    u: [38, 38, 44], // t-shirt shadow
    v: [88, 88, 94], // t-shirt highlight
    J: [50, 72, 108], // jeans
    j: [34, 48, 78], // jeans shadow
    l: [74, 100, 138], // jeans highlight
    o: [36, 36, 44], // shoes
    x: [200, 200, 212], // soles
    N: [18, 18, 24], // lanyard
    R: [188, 72, 72], // tongue
    m: [112, 42, 48] // inside of mouth
  }

  const mouths = {
    closed: strip(`
      K............K
      .KK........KK.
      ..KKKKKKKKKK..`),
    half: strip(`
      KKKKKKKKKKKKKK
      KWWWWWWWWWWWWK
      .KKKKKKKKKKKK.`),
    open: strip(`
      KKKKKKKKKKKKKK
      KWWWWWWWWWWWWK
      KKKKKKKKKKKKKK
      KmmRRRRRRRRmmK
      .KmRRRRRRRRmK.
      ..KKKKKKKKKK..`)
  }
  const eye = strip(`
    .KKKKK.
    KWWEEWK
    .WEKKW.
    .WEKKW.
    ..WEEW.`)

  // Lanyard text is white dots along the strap.
  const dots = (cell, points) => points.forEach(([x, y]) => { cell[y][x] = 'W' })

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  function portrait(mouth) {
    const cell = grid(64, 64)
    // T-shirt over the shoulders
    shape(cell, [[23, 49], [10, 53], [4, 58], [2, 64], [62, 64], [60, 58], [54, 53], [41, 49]], { fill: 'T', stroke: 'K' })
    shape(cell, [[56, 55], [60, 58], [62, 64], [50, 64], [52, 56]], { fill: 'u', over: 'T' })
    shape(cell, [[10, 54], [5, 58], [4, 62], [12, 58]], { fill: 'v', over: 'T' })
    shape(cell, [[26, 42], [38, 42], [38, 49], [32, 52], [26, 49]], { fill: 's', stroke: 'K' })
    shape(cell, [[23, 48], [27, 52], [32, 54], [37, 52], [41, 48], [38, 48], [32, 51], [26, 48]], { fill: 'u', stroke: 'K' })
    // Lanyard around the neck with an ID card
    shape(cell, [[24, 44], [27, 44], [32, 54], [29, 55]], { fill: 'N' })
    shape(cell, [[40, 44], [37, 44], [32, 54], [35, 55]], { fill: 'N' })
    dots(cell, [[26, 46], [28, 50], [38, 46], [36, 50]])
    shape(cell, [[30, 53], [34, 53], [34, 57], [30, 57]], { fill: 'x', stroke: 'K' })
    shape(cell, [[25, 56], [39, 56], [39, 64], [25, 64]], { fill: 'W', stroke: 'K' })
    shape(cell, [[26, 57], [38, 57], [38, 59], [26, 59]], { fill: 'E' })
    shape(cell, [[27, 60], [31, 60], [31, 64], [27, 64]], { fill: 's', stroke: 'K' })
    line(cell, [[33, 61], [37, 61]], 'T')
    line(cell, [[33, 63], [36, 63]], 'T')
    // Ears and face
    for (const x of [13, 51]) shape(cell, [[x - 3, 29], [x, 27], [x + 3, 29], [x + 2, 36], [x, 38], [x - 2, 36]], { fill: 's', stroke: 'K', smooth: true })
    shape(cell, [[15, 20], [15, 34], [18, 42], [25, 48], [32, 49], [39, 48], [46, 42], [49, 34], [49, 20], [32, 10]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 22], [48, 35], [45, 42], [38, 48], [32, 49], [38, 46], [43, 41], [46, 34], [46, 22]], { fill: 's', over: 'S' })
    // Stubble on the cheeks, jaw and above the lip
    shape(cell, [[16, 34], [19, 43], [25, 48], [32, 49], [39, 48], [45, 43], [48, 34], [44, 38], [38, 39], [32, 38], [26, 39], [20, 38]], { fill: 't', over: 'Ss' })
    // Tousled hair swept up from the forehead
    shape(cell, [[14, 32], [12, 24], [13, 16], [17, 11], [22, 8], [28, 5], [33, 2], [38, 1], [44, 4], [49, 8], [52, 14], [52, 23], [50, 32], [48, 26], [47, 20], [42, 16], [34, 14], [26, 14], [20, 17], [17, 22], [16, 27]], { fill: 'H', stroke: 'K' })
    shape(cell, [[50, 12], [52, 18], [52, 24], [50, 31], [48, 25], [47, 19], [42, 16], [36, 15], [44, 12]], { fill: 'h', over: 'H' })
    shape(cell, [[13, 17], [12, 24], [14, 31], [16, 26], [15, 20]], { fill: 'h', over: 'H' })
    shape(cell, [[20, 12], [26, 8], [34, 4], [29, 10], [24, 14]], { fill: 'L', over: 'H' })
    shape(cell, [[37, 4], [42, 3], [47, 8], [41, 8]], { fill: 'L', over: 'H' })
    line(cell, [[17, 15], [20, 11]], 'L')
    line(cell, [[30, 11], [36, 8]], 'h')
    // Face
    line(cell, [[20, 27], [24, 25], [28, 26]], 'h')
    line(cell, [[36, 26], [40, 25], [44, 27]], 'h')
    put(cell, eye, 20, 29)
    put(cell, mirror(eye), 37, 29)
    put(cell, ['.s.', '.ss', 'sss'], 31, 35)
    put(cell, mouths[mouth], 25, 41)
    return cell
  }

  // Full figure, 64 x 96: relaxed, one hand in a pocket, waving with the other.
  function figure() {
    const cell = grid(64, 96)
    // Jeans and shoes
    shape(cell, [[22, 58], [32, 58], [31, 90], [22, 90]], { fill: 'J', stroke: 'K' })
    shape(cell, [[32, 58], [42, 58], [42, 90], [33, 90]], { fill: 'J', stroke: 'K' })
    shape(cell, [[37, 60], [42, 60], [42, 90], [38, 90]], { fill: 'j', over: 'J' })
    shape(cell, [[24, 62], [28, 62], [27, 80], [24, 80]], { fill: 'l', over: 'J' })
    line(cell, [[23, 84], [30, 85]], 'j')
    shape(cell, [[20, 89], [31, 89], [31, 95], [17, 95], [17, 92]], { fill: 'o', stroke: 'K' })
    shape(cell, [[33, 89], [44, 89], [47, 92], [47, 95], [33, 95]], { fill: 'o', stroke: 'K' })
    line(cell, [[18, 94], [30, 94]], 'x')
    line(cell, [[34, 94], [46, 94]], 'x')
    // T-shirt
    shape(cell, [[24, 33], [18, 36], [19, 50], [18, 64], [46, 64], [45, 50], [46, 36], [40, 33]], { fill: 'T', stroke: 'K' })
    shape(cell, [[41, 36], [45, 36], [44, 50], [46, 64], [40, 64], [41, 50]], { fill: 'u', over: 'T' })
    shape(cell, [[21, 38], [25, 36], [24, 52], [21, 52]], { fill: 'v', over: 'T' })
    line(cell, [[28, 52], [34, 54], [38, 53]], 'u')
    // Right arm: hand in the pocket
    shape(cell, [[44, 34], [50, 37], [51, 47], [44, 47]], { fill: 'T', stroke: 'K' })
    shape(cell, [[45, 46], [51, 46], [49, 59], [46, 59]], { fill: 'S', stroke: 'K' })
    shape(cell, [[48, 48], [51, 47], [49, 58], [47, 58]], { fill: 's', over: 'S' })
    shape(cell, [[45, 58], [51, 58], [51, 62], [44, 62]], { fill: 'S', stroke: 'K' })
    // Left arm: waves hello
    shape(cell, [[20, 34], [14, 36], [9, 47], [15, 50], [21, 43]], { fill: 'T', stroke: 'K' })
    shape(cell, [[7, 47], [14, 48], [12, 34], [6, 35]], { fill: 'S', stroke: 'K' })
    shape(cell, [[4, 25], [7, 21], [9, 24], [11, 21], [13, 25], [13, 35], [5, 36]], { fill: 'S', stroke: 'K' })
    line(cell, [[7, 25], [7, 29]], 's')
    line(cell, [[10, 25], [10, 29]], 's')
    // Neck and collar
    shape(cell, [[28, 28], [36, 28], [36, 34], [32, 37], [28, 34]], { fill: 's', stroke: 'K' })
    shape(cell, [[26, 32], [28, 36], [32, 38], [36, 36], [38, 32], [36, 32], [32, 35], [28, 32]], { fill: 'u', stroke: 'K' })
    // Lanyard around the neck with an ID card on the chest
    shape(cell, [[25, 34], [28, 34], [33, 45], [30, 45]], { fill: 'N' })
    shape(cell, [[39, 34], [36, 34], [31, 45], [34, 45]], { fill: 'N' })
    dots(cell, [[27, 37], [29, 41], [37, 37], [35, 41]])
    shape(cell, [[30, 44], [34, 44], [34, 48], [30, 48]], { fill: 'x', stroke: 'K' })
    shape(cell, [[25, 47], [39, 47], [39, 62], [25, 62]], { fill: 'W', stroke: 'K' })
    shape(cell, [[26, 48], [38, 48], [38, 51], [26, 51]], { fill: 'E' })
    shape(cell, [[27, 53], [32, 53], [32, 59], [27, 59]], { fill: 's', stroke: 'K' })
    line(cell, [[34, 54], [37, 54]], 'T')
    line(cell, [[34, 56], [37, 56]], 'T')
    line(cell, [[27, 60], [37, 60]], 'T')
    // Head
    for (const x of [19, 45]) shape(cell, [[x - 1, 19], [x + 1, 18], [x + 3, 19], [x + 2, 25], [x, 26], [x - 1, 25]], { fill: 's', stroke: 'K' })
    shape(cell, [[21, 14], [21, 24], [24, 30], [32, 34], [40, 30], [43, 24], [43, 14]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 16], [43, 24], [40, 30], [35, 33], [38, 29], [41, 23]], { fill: 's', over: 'S' })
    shape(cell, [[22, 24], [24, 30], [32, 34], [40, 30], [42, 24], [38, 27], [32, 27], [26, 27]], { fill: 't', over: 'Ss' })
    shape(cell, [[20, 24], [18, 16], [19, 10], [22, 7], [27, 4], [31, 2], [36, 0], [41, 2], [44, 5], [46, 10], [46, 16], [45, 24], [43, 18], [41, 14], [32, 12], [25, 13], [22, 18]], { fill: 'H', stroke: 'K' })
    shape(cell, [[45, 8], [46, 16], [45, 23], [43, 17], [41, 13], [34, 12], [42, 10]], { fill: 'h', over: 'H' })
    shape(cell, [[23, 8], [28, 4], [35, 3], [29, 8]], { fill: 'L', over: 'H' })
    line(cell, [[24, 18], [28, 17]], 'h')
    line(cell, [[36, 17], [40, 18]], 'h')
    const eyeF = ['.KKKK.', 'KWEKWK', '.WEKW.']
    put(cell, eyeF, 24, 19)
    put(cell, mirror(eyeF), 34, 19)
    put(cell, ['s', 's'], 32, 22)
    put(cell, ['KKKKKKKK', 'KWWWWWWK', '.KKKKKK.'], 28, 26)
    return cell
  }

  return { palette, portrait, figure }
}
