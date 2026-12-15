// Ulrikke Akerbæk: dark bob with plum tips, big smile, yellow plaid coat,
// grey knit scarf, navy trousers and black ankle boots.
export default ({ strip, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [32, 32, 48], // outline and eyes
    H: [80, 48, 56], // hair
    h: [56, 32, 48], // hair shadow
    L: [128, 80, 80], // hair highlight
    P: [136, 40, 104], // plum tips
    S: [248, 208, 176], // skin
    s: [224, 152, 128], // skin shadow
    C: [240, 160, 152], // cheeks
    W: [248, 248, 248], // eyes and smile
    M: [152, 40, 64], // mouth
    Y: [248, 184, 40], // coat
    y: [208, 136, 32], // coat shadow
    R: [208, 56, 96], // red stripes
    V: [72, 56, 112], // dark stripes
    G: [136, 144, 152], // scarf
    g: [96, 104, 120], // scarf shadow
    N: [56, 64, 120], // trousers
    n: [40, 48, 88], // far leg
    B: [64, 64, 80], // boots
    b: [112, 112, 136], // boot highlight
    // Only in the portrait and figure
    r: [160, 40, 80], // red stripes in shadow
    v: [48, 40, 80], // dark stripes in shadow
    T: [232, 112, 120], // tongue and lips
    E: [120, 80, 56], // iris
    p: [184, 72, 136] // plum highlight
  }

  // The part is on the character's left, and the hair sweeps to the right.
  const headFront = strip(`
    .....KKKKKKKKKK.....
    ...KKHHHHHHLLHKKK...
    ..KHHHLLLLHhHLLHHK..
    .KHHLLHHHHhHHHLLHHK.
    .KHLHHHHHhHHHHHLHHK.
    .KHHHHHHhsShHHHHHHK.
    KHHHHHhsSSSSShHHHHHK
    KHHHhsSSSSSSSSshHHHK
    KHHhSSSSSSSSSSSShHHK
    KHHhKKKSSSSSSKKKhHHK
    KHHhWKKSSSSSSKKWhHHK
    KHHhWKKSSSSSSKKWhHHK
    KHHhSSSSSssSSSSShHHK
    KHHhCSSSSSSSSSSChHHK
    KPHhSSsWWWWWWsSShHPK
    KPPHsSSsMMMMsSSsHPPK
    .KPPKsSSSSSSSSsKPPK.
    .KPPKKssssssssKKPPK.
    ..KK..KKKKKKKK..KK..`)

  const headBack = strip(`
    .....KKKKKKKKKK.....
    ...KKKHLLHHHHHHKK...
    ..KHHLLHhHLLLLHHHK..
    .KHHLLHHHhHHHHLLHHK.
    .KHHLHHHHHhHHHHHLHK.
    .KHHHHHHHHhHHHHHHHK.
    KHHHHHhHHHHhHHHHHHHK
    KHHLHHhHHHHhHHHHLHHK
    KHHLHHHHHHHHHHhHLHHK
    KHHHHHHHhHHHHHhHHHHK
    KHHhHHHHhHHLHHHHHhHK
    KHHhHHLHHHHLHHHHHhHK
    KHHHHHLHHHHHHhHHHHHK
    KHHHHHHHHhHHHhHHHHHK
    KPHHhHHPHhHHPHHHhHPK
    KPPHhPHPPHHPPHPHhPPK
    .KPPPPPPPPPPPPPPPPK.
    .KPPPhPPPPPPPPhPPPK.
    ..KKKKKKKKKKKKKKKK..`)

  // Head facing left. The right view is mirrored.
  const headSide = strip(`
    .....KKKKKKKK.......
    ...KKHHHLLLHHKK.....
    ..KHHHLLLHHHHHHK....
    ..KHHLLHHHHLLHHHK...
    ..KHLHHHHHHHLLHHHK..
    ..KhHHHhHHHHHHHHHK..
    ..KShhhHHHHHhHHHHK..
    ..KSSShHHHHhHHHHHK..
    ..KSSSShHHHHHHhHHHK.
    ..KSKKKshHHHHHhHHHK.
    ..KSKKWshHHHhHHHHHK.
    ..KSKKWshHHHhHHHHHK.
    ..KSSSSshHHHHhHHHHK.
    ..KSSSCCshHHHhHHHHK.
    ..KWWsSSshHHHHHHPPK.
    ..KMMsSSshHHPHHPPPK.
    ...KSSSSsKPPPPPPPK..
    ....KKssssKPPPPKK...
    ......KKKK.KKKK.....`)

  // Weave stripes into a small piece of coat. Offsets line the stripes up with the art.
  const plaid = (rows, dx = 0, dy = 0) => rows.map((row, y) => [...row].map((letter, x) => {
    if (letter !== 'Y') return letter
    const [i, j] = [(x + dx) % 6, (y + dy) % 5]
    return i === 0 || j === 0 ? 'V' : i === 3 || j === 3 ? 'R' : 'Y'
  }).join(''))

  const bodyFront = plaid(strip(`
    ....KGGGGGGGGGGK....
    ...KYYGgGggGgGYYK...
    ...KYYYGggggGYYYK...
    ....KYYyGGGGyYYK....
    ....KYYYyYYyYYYK....
    ....KYYYYKYYYYYK....
    ....KYYYYKYYYYYK....
    ...KYYYYYKYYYYYYK...
    ...KyyyyyKyyyyyyK...`), 0, 2)
  const bodyBack = plaid(strip(`
    ....KGGGGGGGGGGK....
    ...KYYYYYYYYYYYYK...
    ...KYYYYYYYYYYYYK...
    ....KYYYYYYYYYYK....
    ....KYYYYYYYYYYK....
    ....KYYYYYYYYYYK....
    ....KYYYYyYYYYYK....
    ...KYYYYYyYYYYYYK...
    ...KyyyyyKyyyyyyK...`), 0, 2)
  const bodySide = plaid(strip(`
    .....KGGGGGGGK......
    .....KGgGgYYYYK.....
    .....KYGGYYYYYK.....
    .....KYYYYYYYYK.....
    .....KYYYYYYYYK.....
    .....KYYYYYYYYK.....
    .....KYYYYYYYYK.....
    ....KYYYYYYYYYYK....
    ....KyyyyyyyyyyK....`), 1, 2)

  const legsIdle = strip(`
    ....KNNNNKKNNNNK....
    ....KBbBK..KBbBK....
    ....KBBBK..KBBBK....
    ....KKKKK..KKKKK....`)
  // Left side of the cell steps forward. Mirror it for the other step.
  const legsStep = strip(`
    ....KNNNNKKnnnnK....
    ....KBbBKKKBBBK.....
    ....KBBBK..KKK......
    ....KKKKK...........`)
  const legsSideIdle = strip(`
    ......KNNNNNNK......
    ......KBBbBBK.......
    .....KBBBBBBK.......
    .....KKKKKKKK.......`)
  // Near leg forward, then far leg forward
  const legsSideNear = strip(`
    .....KNNNNKnnnK.....
    ....KBbBBK.KBBBK....
    ...KBBBBK...KBBBK...
    ...KKKKKK....KKK....`)
  const legsSideFar = strip(`
    .....KnnnnKNNNK.....
    ....KBBBBK.KBbBK....
    ...KBBBBK...KBBBK...
    ...KKKKKK....KKK....`)

  const armIdle = plaid(['KYYK', 'KYYK', 'KYYK', 'KYYK', 'KyyK', 'KSSK', '.KK.'], 1, 3)
  const armForward = plaid(['KYYK', 'KYYK', 'KYYK', 'KYYK', 'KYYK', 'KyyK', 'KSSK', '.KK.'], 1, 3)
  const armBack = plaid(['KYYK', 'KYYK', 'KyyK', 'KSSK', '.KK.'], 1, 3)
  const sideArmIdle = plaid(['.KK.', 'KYYK', 'KYYK', 'KYYK', 'KYYK', 'KyyK', 'KSSK', '.KK.'], 1, 2)
  const sideArmBack = plaid(['.KKK..', 'KYYYK.', 'KYYYYK', '.KYYYK', '..KyyK', '..KSSK', '...KK.'], 1, 2)

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down', idle = pose === 'idle'
    // The same art works from behind, where the foot higher up is the one in front.
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    // The arm opposite the leading foot swings forward.
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 7, 20)
    put(cell, mirror(arm('right')), 21, 20)
    put(cell, front ? headFront : headBack, 6, idle ? 1 : 2)
    return cell
  }

  // Drawn facing left. The right view is mirrored.
  function side(view, pose) {
    const cell = grid()
    const idle = pose === 'idle'
    // Swap the steps on the left so the same foot leads stepA in every view.
    const near = pose === (view === 'left' ? 'stepB' : 'stepA')
    put(cell, idle ? legsSideIdle : near ? legsSideNear : legsSideFar, 6, 28)
    put(cell, bodySide, 6, 19)
    // The near arm swings against the near leg.
    if (idle) put(cell, sideArmIdle, 13, 20)
    else if (near) put(cell, sideArmBack, 13, 20)
    else put(cell, mirror(sideArmBack), 9, 20)
    put(cell, headSide, 6, idle ? 1 : 2)
    return view === 'left' ? cell : cell.map(row => row.reverse())
  }

  // Turn unwoven cloth (Q, or q in shadow) into plaid. Cloth that is already woven is
  // left alone, so each part can have its own pattern. `slant` tilts the stripes.
  function weave(cell, { size = 12, slant = 0, dx = 0, dy = 0 } = {}) {
    const at = value => ((Math.round(value) % size) + size) % size
    cell.forEach((row, y) => row.forEach((letter, x) => {
      const shade = { Q: 0, q: 1 }[letter]
      if (shade === undefined) return
      const [i, j] = [at(x + slant * y + dx), at(y - slant * x + dy)]
      const half = size / 2
      row[x] = (i < 2 || j < 2 ? 'Vv' : i === half || j === half ? 'Rr' : 'Yy')[shade]
    }))
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      M..............M
      MM............MM
      .MMMMMMMMMMMMMM.
      ...TTTTTTTTTT...
      .....ssssss.....`),
    half: strip(`
      MMMMMMMMMMMMMMMM
      MWWWWWWWWWWWWWWM
      .MWWWWWWWWWWWWM.
      ..TMMMMMMMMMMT..
      ....TTTTTTTT....`),
    open: strip(`
      MMMMMMMMMMMMMMMM
      MWWWWWWWWWWWWWWM
      .MWWWWWWWWWWWWM.
      .TMMMMMMMMMMMMT.
      ..TMMTTTTTTMMT..
      ...TTTTTTTTTT...`)
  }
  const eye = strip(`
    ..KKKKK..
    KKKKKKKK.
    .KWKKKWK.
    ..WKWKW..
    ..WEKKW..
    ..WEEEW..
    ...sss...`)

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Hair behind the neck
    shape(cell, [[13, 18], [10, 34], [10, 53], [54, 53], [54, 34], [51, 18]], { fill: 'h', stroke: 'K' })
    // Coat
    shape(cell, [[20, 48], [11, 52], [4, 56], [1, 64], [63, 64], [60, 56], [53, 52], [44, 48]], { fill: 'Q', stroke: 'K' })
    shape(cell, [[5, 57], [2, 64], [10, 64], [9, 59]], { fill: 'q', over: 'Q' })
    shape(cell, [[59, 57], [62, 64], [54, 64], [55, 59]], { fill: 'q', over: 'Q' })
    weave(cell, { dx: 4, dy: 4 })
    // Lapels
    for (const flip of [false, true]) {
      const side = points => flip ? points.map(([x, y]) => [64 - x, y]) : points
      shape(cell, side([[20, 48], [14, 52], [13, 58], [18, 60], [17, 64], [32, 64], [24, 54]]), { fill: 'Q', stroke: 'K' })
    }
    weave(cell, { size: 10, slant: 0.5, dx: 2, dy: 3 })
    // Knit scarf
    shape(cell, [[20, 46], [18, 52], [22, 58], [32, 62], [42, 58], [46, 52], [44, 46]], { fill: 'G', stroke: 'K', smooth: true })
    for (let x = 21; x <= 43; x += 3) line(cell, [[x, 52], [x + (x < 32 ? 1 : x > 32 ? -1 : 0), 60]], 'g')
    shape(cell, [[20, 46], [20, 52], [26, 55], [32, 56], [38, 55], [44, 52], [44, 46]], { fill: 'g', over: 'G' })
    // Face
    shape(cell, [[15, 16], [15, 33], [18, 42], [23, 48], [29, 52], [35, 52], [41, 48], [46, 42], [49, 33], [49, 16], [32, 9]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 18], [49, 33], [47, 42], [42, 48], [45, 37], [46, 18]], { fill: 's', over: 'S' })
    // Hair: parted on the viewer's right
    const left = [[38, 11], [32, 18], [24, 22], [18, 27], [17, 36], [18, 43], [21, 50], [15, 53], [11, 51], [7, 52], [8, 40], [9, 28], [10, 16], [17, 7], [27, 2], [36, 3]]
    const right = [[37, 10], [41, 18], [46, 25], [47, 36], [46, 43], [43, 50], [49, 53], [53, 51], [57, 52], [56, 40], [55, 28], [54, 16], [48, 7], [40, 3], [34, 3]]
    line(cell, [[38, 13], [32, 20], [24, 24], [19, 29]], 's')
    line(cell, [[39, 14], [42, 20], [45, 26]], 's')
    for (const lock of [left, right]) shape(cell, lock, { fill: 'H', stroke: 'K', smooth: true })
    // Plum tips
    shape(cell, [[6, 44], [8, 36], [10, 45], [12, 39], [14, 46], [16, 41], [22, 50], [18, 56], [5, 56]], { fill: 'P', over: 'H' })
    shape(cell, [[58, 44], [56, 36], [54, 45], [52, 39], [50, 46], [48, 41], [42, 50], [46, 56], [59, 56]], { fill: 'P', over: 'H' })
    line(cell, [[11, 44], [10, 50]], 'p')
    line(cell, [[17, 45], [18, 50]], 'p')
    line(cell, [[53, 44], [54, 50]], 'p')
    line(cell, [[47, 45], [46, 50]], 'p')
    // Hair color instead of black where the hair meets the face
    for (let y = 10; y <= 41; y++) for (let x = 16; x <= 48; x++) if (cell[y][x] === 'K') cell[y][x] = 'h'
    // Strands
    line(cell, [[35, 6], [27, 10], [18, 17], [13, 26], [12, 38]], 'L')
    line(cell, [[33, 5], [25, 8], [17, 14]], 'L')
    line(cell, [[35, 10], [28, 15], [20, 20], [15, 28], [14, 40]], 'h')
    line(cell, [[10, 24], [9, 34], [9, 44]], 'h')
    line(cell, [[41, 6], [48, 12], [52, 20], [53, 31]], 'L')
    line(cell, [[40, 10], [46, 17], [50, 26], [50, 38]], 'h')
    line(cell, [[55, 26], [55, 40]], 'h')
    // Brows, eyes, nose and cheeks
    line(cell, [[22, 25], [24, 24], [28, 24]], 'H')
    line(cell, [[36, 24], [40, 24], [43, 25]], 'H')
    put(cell, eye, 19, 27)
    put(cell, mirror(eye), 36, 27)
    put(cell, ['...s', '..Ss', 'sSSs', '.ss.'], 30, 33)
    put(cell, ['.CCC.', 'CCCCC', '.CCC.'], 19, 36)
    put(cell, ['.CCC.', 'CCCCC', '.CCC.'], 40, 36)
    put(cell, mouths[mouth], 24, 41)
    return cell
  }

  // Full figure for trainer cards and battles, 64 x 96. She waves, other hand in the pocket.
  function figure() {
    const cell = grid(64, 96)
    // Trousers and chunky boots
    shape(cell, [[23, 62], [33, 62], [32, 84], [24, 84]], { fill: 'N', stroke: 'K' })
    shape(cell, [[33, 62], [43, 62], [42, 84], [34, 84]], { fill: 'N', stroke: 'K' })
    shape(cell, [[30, 64], [33, 64], [32, 84], [29, 84]], { fill: 'n', over: 'N' })
    shape(cell, [[40, 64], [43, 64], [42, 84], [39, 84]], { fill: 'n', over: 'N' })
    shape(cell, [[23, 80], [32, 80], [32, 95], [18, 95], [18, 91], [23, 88]], { fill: 'B', stroke: 'K' })
    shape(cell, [[34, 80], [43, 80], [43, 88], [48, 91], [48, 95], [34, 95]], { fill: 'B', stroke: 'K' })
    for (const x of [27, 38]) shape(cell, [[x, 82], [x + 2, 82], [x + 2, 88], [x, 88]], { fill: 'b' })
    line(cell, [[20, 91], [24, 89]], 'b')
    line(cell, [[46, 91], [42, 89]], 'b')
    line(cell, [[19, 93], [31, 93]], 'K')
    line(cell, [[35, 93], [47, 93]], 'K')
    // Coat down to the thighs
    shape(cell, [[25, 34], [19, 38], [21, 50], [18, 71], [48, 71], [45, 50], [47, 38], [41, 34]], { fill: 'Q', stroke: 'K' })
    shape(cell, [[42, 40], [46, 40], [45, 50], [48, 71], [43, 71]], { fill: 'q', over: 'Q' })
    weave(cell, { size: 10, dx: 2, dy: 2 })
    line(cell, [[35, 48], [35, 71]], 'K')
    for (const y of [52, 59]) for (const x of [30, 38]) put(cell, ['KK', 'KK'], x, y)
    // Arm with the hand in the pocket
    shape(cell, [[44, 37], [49, 40], [53, 52], [50, 59], [44, 63], [40, 59], [46, 53], [43, 44]], { fill: 'Q', stroke: 'K' })
    shape(cell, [[50, 43], [53, 52], [50, 59], [44, 63], [42, 61], [48, 55]], { fill: 'q', over: 'Q' })
    weave(cell, { size: 10, slant: 0.3, dx: 5, dy: 3 })
    line(cell, [[39, 57], [43, 65]], 'K')
    // Waving arm
    shape(cell, [[23, 37], [18, 39], [9, 49], [11, 55], [17, 55], [24, 48]], { fill: 'Q', stroke: 'K' })
    shape(cell, [[10, 51], [12, 55], [17, 54], [23, 48], [16, 50]], { fill: 'q', over: 'Q' })
    shape(cell, [[6, 37], [8, 52], [16, 52], [14, 36]], { fill: 'Q', stroke: 'K' })
    weave(cell, { size: 10, slant: -0.3, dx: 1, dy: 4 })
    put(cell, strip(`
      ...KK.KK...
      ..KSSKSSKK.
      .KKSSKSSKSK
      KSKSSSSSKSK
      KSSKSSSSSSK
      KSSSSSSSSSK
      .KSSSSssSSK
      ..KSSSSSSK.
      ..KsSSSSsK.
      ...KssssK..`), 4, 27)
    // Hair behind the neck, lapels and scarf
    shape(cell, [[20, 12], [19, 32], [23, 35], [43, 35], [47, 32], [46, 12]], { fill: 'h', stroke: 'K' })
    for (const flip of [false, true]) {
      const side = points => flip ? points.map(([x, y]) => [66 - x, y]) : points
      shape(cell, side([[26, 34], [22, 38], [23, 43], [26, 43], [33, 50], [33, 42]]), { fill: 'Q', stroke: 'K' })
    }
    weave(cell, { size: 8, slant: 0.5, dx: 1, dy: 1 })
    shape(cell, [[25, 32], [24, 37], [29, 42], [33, 43], [37, 42], [42, 37], [41, 32]], { fill: 'G', stroke: 'K' })
    shape(cell, [[25, 32], [26, 37], [33, 39], [40, 37], [41, 32]], { fill: 'g', over: 'G' })
    for (const x of [28, 31, 35, 38]) line(cell, [[x, 38], [x, 41]], 'g')
    // Head
    shape(cell, [[23, 10], [23, 22], [25, 28], [30, 33], [36, 33], [41, 28], [43, 22], [43, 10], [33, 6]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 12], [43, 22], [40, 29], [40, 12]], { fill: 's', over: 'S' })
    shape(cell, [[37, 6], [33, 9], [28, 11], [25, 15], [24, 26], [26, 32], [22, 34], [17, 33], [18, 22], [19, 11], [24, 4], [31, 1], [37, 2]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[36, 6], [39, 11], [42, 16], [42, 26], [40, 32], [44, 34], [49, 33], [48, 22], [47, 11], [43, 4], [38, 2], [35, 2]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[16, 28], [18, 23], [20, 29], [22, 25], [27, 32], [24, 36], [15, 36]], { fill: 'P', over: 'H' })
    shape(cell, [[50, 28], [48, 23], [46, 29], [44, 25], [39, 32], [42, 36], [51, 36]], { fill: 'P', over: 'H' })
    line(cell, [[34, 4], [27, 7], [22, 13], [21, 22]], 'L')
    line(cell, [[34, 7], [27, 11], [23, 17], [23, 25]], 'h')
    line(cell, [[40, 5], [44, 10], [45, 18]], 'L')
    line(cell, [[27, 15], [30, 15]], 'H')
    line(cell, [[36, 15], [39, 15]], 'H')
    for (let y = 8; y <= 25; y++) for (let x = 23; x <= 43; x++) if (cell[y][x] === 'K') cell[y][x] = 'h'
    const smallEye = ['KKKK', 'WKKW', 'WKKW', '.KK.']
    put(cell, smallEye, 27, 17)
    put(cell, mirror(smallEye), 36, 17)
    put(cell, ['.s', 'ss'], 32, 21)
    put(cell, ['CCC'], 26, 22)
    put(cell, ['CCC'], 38, 22)
    put(cell, ['MMMMMMMM', 'MWWWWWWM', '.MWWWWM.', '..TTTT..'], 29, 25)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
