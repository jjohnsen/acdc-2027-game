// Ragnhild Baumann: short golden curls, blue eyes, gold earrings and necklace,
// light blue V-neck blouse with a diamond texture, jeans and tan shoes.
export default ({ strip, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [32, 32, 48], // outline and pupils
    H: [208, 144, 72], // hair
    h: [144, 88, 48], // hair shadow
    L: [248, 200, 120], // hair highlight
    S: [248, 208, 176], // skin
    s: [224, 152, 128], // skin shadow
    C: [240, 168, 152], // cheeks
    W: [248, 248, 248], // eyes and smile
    E: [56, 136, 216], // blue eyes
    M: [152, 48, 64], // mouth
    O: [248, 208, 64], // gold earrings and necklace
    Q: [112, 184, 224], // blouse
    q: [72, 136, 184], // blouse shadow
    l: [176, 224, 248], // diamond texture
    N: [64, 80, 136], // jeans
    n: [40, 56, 96], // far leg
    B: [192, 120, 72], // shoes
    b: [136, 80, 56], // far shoe
    // Only in the portrait and figure
    T: [232, 112, 120], // lips
    o: [192, 136, 40], // gold shadow
    G: [184, 192, 208], // laptop
    g: [128, 136, 160] // laptop shadow
  }

  // Points on a circle, from one angle to another. 0 is right and 90 is down.
  const arc = (x, y, r, from, to) => Array.from({ length: 13 }, (_, i) => {
    const angle = (from + (to - from) * i / 12) * Math.PI / 180
    return [x + r * Math.cos(angle), y + r * Math.sin(angle)]
  })

  // Curls as [x, y, radius]. The edge is drawn behind all of them, so they merge
  // into one outline with a bumpy silhouette.
  function curls(cell, list, edge) {
    for (const [x, y, r] of list) shape(cell, arc(x, y, r + 1, 0, 360), { fill: edge, stroke: edge })
    for (const [x, y, r] of list) shape(cell, arc(x, y, r, 0, 360), { fill: 'H', stroke: 'H' })
    for (const [x, y, r] of list) {
      line(cell, arc(x, y, r, 0, 130), 'h')
      line(cell, arc(x, y, r - 1.5, 190, 290), 'L')
      if (r > 4) line(cell, arc(x, y, r - 3, 10, 150), 'h')
    }
    // Soften outline pixels that ended up between two curls
    cell.forEach((row, y) => row.forEach((letter, x) => {
      const around = [-1, 0, 1].flatMap(j => [-1, 0, 1].map(i => cell[y + j]?.[x + i] ?? '.'))
      if (letter === 'K' && !around.includes('.') && around.some(near => 'HhL'.includes(near))) row[x] = 'h'
    }))
  }

  // Shade the hair in a small head with curls. The silhouette and face stay as drawn.
  const curly = (rows, list) => {
    const shaded = grid(20, rows.length)
    curls(shaded, list, 'h')
    return rows.map((row, y) => [...row].map((letter, x) =>
      'HhL'.includes(letter) ? shaded[y][x] === '.' ? 'H' : shaded[y][x] : letter).join(''))
  }

  // The part is on the character's left, and the curls sweep to the right.
  const curlyTop = strip(`
    ....KKKK.KKKKK......
    ..KKHLLHKHLLHHKK....
    .KHLLHHhHHLLHhHHKK..
    KHLHHhHHLLHhHHLLHHK.
    KHHhHLLHHhHHLHHhHHK.
    KHLHHLHhHHhHHHhHLHHK`)
  const headFront = curly([...curlyTop, ...strip(`
    KLLHhHHhShhShhHHhLHK
    KLHHHhSSSSSSSShHHHHK
    KHhHHSSSSSSSSSShHhHK
    KHHhKKKSSSSSSKKKhHHK
    KLHhWKKSSSSSSKKWhHLK
    KHHhWEKSSSSSSKEWhHHK
    KHhhSSSSSssSSSSShhHK
    .KHhCSSSSSSSSSSChHK.
    .KLhSSsWWWWWWsSShLK.
    ..KOsSSsMMMMsSSsOK..
    ..KKKsSSSSSSSSsKKK..
    ....KKKssssssKKK....`)], [[2, 13, 2], [17, 14, 2], [2, 9, 2], [17, 10, 2], [4, 5, 3], [15, 6, 2], [9, 3, 3], [14, 3, 2]])
  const headBack = curly([...mirror(curlyTop), ...strip(`
    KHLHHhHHLLHHhHHHLLHK
    KHHHhHHLHHHhHHLHHHHK
    KHhHHHhHHHhHHLHHhHHK
    KLHHLHHHhHHHLHHhHHLK
    KHHLHHhHHHLHHHhHHLHK
    KHhHHhHHLHHHhHHHhHHK
    KHHHhHHLHHhHHLHhHHHK
    .KHhHHHHhHHHHHhHHHK.
    .KLhHhHHHhHHhHHhHLK.
    ..KhhHhhHHhhHhhhhK..
    ..KKKhhKhhhhKhhKKK..
    ....KKKssssssKKK....`)], [[6, 15, 3], [13, 15, 3], [3, 12, 3], [10, 12, 3], [16, 11, 3], [6, 8, 3], [13, 8, 3], [2, 6, 2], [17, 6, 2], [5, 3, 2], [10, 4, 3], [15, 3, 2]])
  // Head facing left. The right view is mirrored.
  const headSide = curly(strip(`
    ......KKKK.KKKK.....
    ....KKHLLHKHLLHKK...
    ...KHLLHHhHLLHHhHK..
    ..KHLHHhHHLHHhHHLHK.
    ..KHHhHLLHHhHHLHHHK.
    ..KhHHHLHHhHHLLHhHHK
    ..KShHhHHhHHLHHhHHHK
    ..KSSShhHHhHHHhHHLHK
    ..KSSSSShHHhHHHHhLHK
    ..KSKKKSshHHHhHHHHHK
    ..KSKKWSshHHhHLHHhHK
    ..KSKEWSshHhHLHHhHHK
    ..KSSSSSSshHHHHhHHK.
    ..KSSSCCSshHhHHHLHK.
    ..KWWsSSSSOhHHhHHK..
    ..KMMsSSSsOKhhhKK...
    ...KSSSSSssKKKK.....
    ....KKKKsssK........`), [[12, 14, 2], [16, 13, 2], [11, 10, 2], [15, 9, 3], [5, 5, 2], [17, 5, 2], [10, 5, 3], [7, 2, 2], [13, 3, 2]])

  // Diamond texture for a small piece of blouse
  const lattice = (rows, dx = 0, dy = 0) => rows.map((row, y) => [...row].map((letter, x) =>
    letter === 'Q' && ((x + dx + y + dy) % 4 === 0 || (x + dx - y - dy + 40) % 4 === 0) ? 'l' : letter).join(''))

  const bodyFront = lattice(strip(`
    ....KQQSSSSSSQQK....
    ...KQQQOSSSSOQQQK...
    ...KQQQQOSSOQQQQK...
    ....KQQQqOOqQQQK....
    ....KQQQQqqQQQQK....
    ....KQQQQqQQQQQK....
    ....KQQQQqQQQQQK....
    ....KQQQQqQQQQQK....
    ....KqqqqqqqqqqK....`))
  const bodyBack = lattice(strip(`
    ....KqqqqqqqqqqK....
    ...KQQQQQQQQQQQQK...
    ...KQQQQQQQQQQQQK...
    ....KQQQQQQQQQQK....
    ....KQQQQQQQQQQK....
    ....KQQQQQQQQQQK....
    ....KQQQQQQQQQQK....
    ....KQQQQQQQQQQK....
    ....KqqqqqqqqqqK....`))
  const bodySide = lattice(strip(`
    .....KOSSSqqqK......
    .....KQOSQQQQQK.....
    .....KQQQQQQQQK.....
    .....KQQQQQQQQK.....
    .....KQQQQQQQQK.....
    .....KQQQQQQQK......
    .....KQQQQQQQK......
    .....KQQQQQQQK......
    .....KqqqqqqqK......`))

  const legsIdle = strip(`
    ....KNNNNKKNNNNK....
    ....KNNNK..KNNNK....
    ....KBBBK..KBBBK....
    ....KKKKK..KKKKK....`)
  // Left side of the cell steps forward. Mirror it for the other step.
  const legsStep = strip(`
    ....KNNNNKKnnnnK....
    ....KNNNNKKbbbK.....
    ....KBBBK..KKK......
    ....KKKKK...........`)
  const legsSideIdle = strip(`
    ......KNNNNNNK......
    ......KNNNNNNK......
    .....KBBBBBBK.......
    .....KKKKKKKK.......`)
  // Near leg forward, then far leg forward
  const legsSideNear = strip(`
    .....KNNNNKnnnK.....
    ....KNNNNK.KnnnK....
    ...KBBBBK...KbbbK...
    ...KKKKKK....KKK....`)
  const legsSideFar = strip(`
    .....KnnnnKNNNK.....
    ....KnnnnK.KNNNK....
    ...KbbbbK...KBBBK...
    ...KKKKKK....KKK....`)

  const armIdle = lattice(['KQQK', 'KQQK', 'KQQK', 'KqqK', 'KSSK', 'KSSK', '.KK.'])
  const armForward = lattice(['KQQK', 'KQQK', 'KQQK', 'KQQK', 'KqqK', 'KSSK', 'KSSK', '.KK.'])
  const armBack = lattice(['KQQK', 'KQQK', 'KqqK', 'KSSK', '.KK.'])
  const sideArmIdle = lattice(['.KK.', 'KQQK', 'KQQK', 'KQQK', 'KqqK', 'KSSK', 'KSSK', '.KK.'])
  const sideArmBack = lattice(['.KKK..', 'KQQQK.', 'KQQQQK', '.KQQqK', '..KSSK', '..KSSK', '...KK.'])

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

  // Add the diamond texture to all blouse pixels
  function texture(cell, size) {
    cell.forEach((row, y) => row.forEach((letter, x) => {
      if (letter === 'Q' && ((x + y) % size === 0 || (x - y + size * 20) % size === 0)) row[x] = 'l'
    }))
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      M............M
      MM..........MM
      .MMMMMMMMMMMM.
      ...TTTTTTTT...
      ....ssssss....`),
    half: strip(`
      MMMMMMMMMMMMMM
      MWWWWWWWWWWWWM
      .MWWWWWWWWWWM.
      ..TMMMMMMMMT..
      ....TTTTTT....`),
    open: strip(`
      MMMMMMMMMMMMMM
      MWWWWWWWWWWWWM
      .MWWWWWWWWWWM.
      .TMMMMMMMMMMT.
      ..TMMTTTTMMT..
      ...TTTTTTTT...`)
  }
  const eye = strip(`
    ..KKKKK.
    KKKKKKKK
    .KWEEEWK
    ..WKWEW.
    ..WKKEW.
    ..WEEEW.
    ...sss..`)

  function portrait(mouth) {
    const cell = grid(64, 64)
    curls(cell, [[20, 12, 7], [32, 9, 7], [43, 11, 7], [13, 21, 7], [51, 20, 7], [10, 30, 6], [54, 29, 6], [11, 38, 6], [53, 37, 6], [16, 43, 5], [49, 43, 5]], 'K')
    // Blouse, neck and open collar
    shape(cell, [[23, 49], [12, 53], [4, 57], [1, 64], [63, 64], [60, 57], [52, 53], [41, 49]], { fill: 'Q', stroke: 'K' })
    texture(cell, 6)
    shape(cell, [[24, 42], [40, 42], [41, 52], [38, 64], [26, 64], [23, 52]], { fill: 'S', stroke: 'K' })
    shape(cell, [[24, 44], [40, 44], [40, 52], [36, 55], [28, 55], [24, 52]], { fill: 's', over: 'S' })
    for (const flip of [false, true]) {
      const side = points => flip ? points.map(([x, y]) => [64 - x, y]) : points
      shape(cell, side([[23, 47], [19, 50], [19, 55], [22, 64], [28, 64], [24, 54]]), { fill: 'Q', stroke: 'K' })
      line(cell, side([[21, 51], [21, 55], [25, 63]]), 'l')
      line(cell, side([[7, 60], [9, 64]]), 'q')
      line(cell, side([[26, 53], [28, 56], [31, 58]]), 'O')
    }
    put(cell, ['.OOO.', 'OoooO', 'OoooO', 'O.o.O', '.OOO.'], 30, 58)
    // Face
    shape(cell, [[16, 16], [16, 33], [18, 41], [23, 47], [29, 51], [35, 51], [41, 47], [46, 41], [48, 33], [48, 16], [32, 10]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[48, 18], [48, 33], [46, 41], [41, 47], [44, 37], [45, 18]], { fill: 's', over: 'S' })
    // Curls in front, swept from the part on the viewer's right
    curls(cell, [[48, 20, 4], [50, 28, 3], [50, 35, 3], [14, 37, 3], [14, 30, 4], [17, 22, 5], [23, 17, 5], [43, 15, 4], [31, 14, 5], [38, 12, 4]], 'h')
    // Hoop earrings
    for (const x of [14, 47]) put(cell, ['.OO.', 'O..O', 'O..o', '.oo.'], x, 41)
    // Brows, eyes, nose and cheeks
    line(cell, [[22, 25], [24, 24], [28, 24]], 'h')
    line(cell, [[36, 24], [40, 24], [43, 25]], 'h')
    put(cell, eye, 20, 27)
    put(cell, mirror(eye), 36, 27)
    put(cell, ['...s', '..Ss', 'sSSs', '.ss.'], 30, 33)
    for (const x of [20, 40]) put(cell, ['.CCC.', 'CCCCC', '.CCC.'], x, 36)
    put(cell, mouths[mouth], 25, 40)
    return cell
  }

  // Full figure for trainer cards and battles, 64 x 96. Hand on hip, laptop under the arm.
  function figure() {
    const cell = grid(64, 96)
    // Jeans and shoes
    shape(cell, [[23, 59], [33, 59], [32, 90], [24, 90]], { fill: 'N', stroke: 'K' })
    shape(cell, [[33, 59], [43, 59], [42, 90], [34, 90]], { fill: 'N', stroke: 'K' })
    for (const x of [29, 39]) shape(cell, [[x, 62], [x + 4, 62], [x + 3, 90], [x, 90]], { fill: 'n', over: 'N' })
    shape(cell, [[24, 89], [32, 89], [32, 95], [18, 95], [19, 92]], { fill: 'B', stroke: 'K' })
    shape(cell, [[34, 89], [42, 89], [47, 92], [48, 95], [34, 95]], { fill: 'B', stroke: 'K' })
    line(cell, [[20, 94], [31, 94]], 'b')
    line(cell, [[35, 94], [46, 94]], 'b')
    // Hand-on-hip arm, on the viewer's right
    shape(cell, [[43, 36], [48, 38], [55, 50], [53, 54], [45, 59], [42, 55], [48, 50], [43, 44]], { fill: 'Q', stroke: 'K' })
    shape(cell, [[49, 53], [51, 56], [45, 61], [41, 60], [42, 56]], { fill: 'S', stroke: 'K' })
    // Blouse
    shape(cell, [[26, 34], [20, 37], [23, 48], [21, 64], [45, 64], [43, 48], [46, 37], [40, 34]], { fill: 'Q', stroke: 'K' })
    texture(cell, 6)
    shape(cell, [[42, 40], [45, 40], [43, 48], [45, 64], [41, 64]], { fill: 'q', over: 'Ql' })
    line(cell, [[22, 63], [44, 63]], 'q')
    line(cell, [[33, 46], [33, 62]], 'q')
    // Neck, collar and necklace
    shape(cell, [[28, 29], [38, 29], [39, 35], [33, 46], [27, 35]], { fill: 'S', stroke: 'K' })
    shape(cell, [[28, 29], [38, 29], [38, 35], [33, 37], [28, 35]], { fill: 's', over: 'S' })
    line(cell, [[29, 36], [33, 41], [37, 36]], 'O')
    put(cell, ['OOO', 'OoO', '.O.'], 32, 40)
    // Laptop under the other arm
    shape(cell, [[15, 49], [27, 47], [29, 60], [16, 62]], { fill: 'G', stroke: 'K' })
    line(cell, [[18, 61], [28, 59]], 'g')
    put(cell, ['EE', 'EE'], 22, 53)
    const arm = grid(64, 96)
    shape(arm, [[23, 36], [18, 38], [12, 49], [12, 55], [17, 56], [24, 46]], { fill: 'Q', stroke: 'K' })
    texture(arm, 6)
    put(cell, arm.map(row => row.join('')), 0, 0)
    shape(cell, [[12, 54], [17, 55], [18, 61], [20, 64], [17, 66], [13, 63]], { fill: 'S', stroke: 'K' })
    // Head
    curls(cell, [[26, 7, 4], [33, 5, 4], [40, 7, 4], [21, 13, 4], [45, 13, 4], [20, 20, 4], [46, 20, 4], [22, 26, 3], [44, 26, 3]], 'K')
    shape(cell, [[23, 11], [23, 21], [25, 27], [30, 32], [36, 32], [41, 27], [43, 21], [43, 11], [33, 7]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 12], [43, 21], [40, 28], [40, 12]], { fill: 's', over: 'S' })
    curls(cell, [[43, 13, 2], [44, 19, 2], [22, 20, 2], [23, 14, 3], [28, 10, 3], [40, 9, 3], [34, 8, 3]], 'h')
    for (const x of [22, 42]) put(cell, ['OO', 'Oo'], x, 26)
    line(cell, [[27, 15], [30, 15]], 'h')
    line(cell, [[36, 15], [39, 15]], 'h')
    const smallEye = ['KKKK', 'WEKW', 'WKKW', '.EE.']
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
