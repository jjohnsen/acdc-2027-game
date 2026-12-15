// Town Guide Tom: blue cap, yellow hi-vis vest, red fanny pack stuffed with brochures,
// sweaty cheeks. In idle he points confidently in the wrong direction (sideways from the
// front, backwards when seen from the side). The fanny pack is worn at the front.
export default ({ strip, half, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [40, 40, 56], // outline
    C: [56, 104, 184], // cap
    c: [36, 68, 130], // cap shadow and brim
    L: [112, 164, 232], // cap highlight
    h: [112, 64, 32], // hair
    s: [224, 144, 104], // skin shadow
    S: [248, 192, 148], // skin
    W: [248, 248, 248], // white
    w: [120, 200, 248], // sweat
    B: [208, 220, 236], // shirt sleeve
    Y: [252, 220, 24], // vest
    y: [208, 160, 16], // vest shadow
    G: [224, 236, 244], // reflective stripe
    b: [96, 72, 56], // belt
    F: [216, 56, 48], // fanny pack
    g: [64, 176, 96], // brochure
    R: [200, 64, 72], // mouth
    P: [184, 160, 112], // trousers
    p: [136, 116, 80], // far leg
    o: [96, 64, 40], // shoes
    r: [240, 136, 112] // flushed cheeks
  }
  const pad = (...rows) => strip(rows.map(r => r.padEnd(20, '.')).join('\n'))

  const hairTop = half(`
    .....KKKKK
    ...KKCCCCC
    ..KCCCLLLL
    .KCCCLLLLL
    .KCCCCCCCC
    KCCCCCCCCC
    KCCCCCCCCC`)

  const headFront = [...hairTop, ...strip(`
    KccccccccccccccccccK
    KhsssssssssssssssshK
    KhSwSSSSSSSSSSSSSShK
    KSSWKSSSSSSSSSSKWSSK
    KSSSSSSSSSSSSSSSwSSK
    .KSSSSSSSssSSSSSwSK.
    ..KSSSSSWWWWSSSSSK..
    ...KsSSSKKKKSSSsK...
    ....KsSSSSSSSSsK....
    .....KKssSSssKK.....
    .......KKKKKK.......`)]

  const headBack = [...hairTop, ...half(`
    KCCCCCCCCC
    KccccccccC
    Khhhhhhhhh
    KSKhhhhhhh
    KSKhhhhhhh
    .KKhhhhhhh
    ..KKhhhhhh
    ..KKhhhhss
    ...KKssssS
    ....KKssss
    .....KKKKK`)]

  // Head facing left, cap brim to the front. The right view is mirrored.
  const headSide = pad(
    '......KKKKKKKK',
    '....KKCCCCCCCCKK',
    '...KCCLLLLCCCCCCK',
    '..KCLLLLLLLCCCCCCK',
    '..KCLLCCCLLCCCCCCcK',
    '.KCCCCCCCCCCCCCCCcK',
    '.KCCCCCCCCCCCCCCCcK',
    'KccccccccccCCCCCCcK',
    '.KsSSShhhhhhhhhhhhK',
    '.KSSSSShhhhhhhhhhK',
    '.KSKWSSShhhhhhhhhhK',
    'KSSSSSSSwShhhhhhhhhK',
    '.KSSSSSSSwhhhhhhhhK',
    '.KSKKKSSSShhhhhhhhK',
    '.KsSSSSSSShhhhhhK',
    '..KKsSSSSsshhhhK',
    '...KKKssssssKK',
    '.....KKKKKK')

  const bodyFront = pad(
    '....KyYWWWWWWYyK',
    '...KyYGYYyyYYGYyK',
    '...KyYGYYyyYYGYyK',
    '....KYGYYyyYYGYK',
    '....KGGGGGGGGGGK',
    '....KYGYYyyYYGYK',
    '....KbbbWggWbbbK',
    '....KbFFFFFFFFbK',
    '....KKFFFFFFFFKK')
  const bodyBack = pad(
    '....KyYYYYYYYYyK',
    '...KyYGYYYYYYGYyK',
    '...KyYGYYYYYYGYyK',
    '....KYGYYYYYYGYK',
    '....KGGGGGGGGGGK',
    '....KYGYYYYYYGYK',
    '....KyyyyyyyyyyK',
    '....KbbbbbbbbbbK',
    '....KbbbbbbbbbbK')

  const bodySide = pad(
    '.....KWWYYYYyK',
    '.....KGYYYYYyK',
    '.....KGYYYYYyK',
    '.....KGGGGGGyK',
    '.....KGYYYYYyK',
    '.....KYYYYYYyK',
    '...KWWFbbbbbbK',
    '..KFFFFFbbbbbK',
    '..KKFFFFFKbbbK')

  const legsIdle = strip(`
    ....KPPPPKKPPPPK....
    ....KPPPK..KPPPK....
    ....KoooK..KoooK....
    ....KKKKK..KKKKK....`)
  const legsStep = strip(`
    ....KPPPPKKppppK....
    ....KPPPPKKoooK.....
    ....KoooK..KKK......
    ....KKKKK...........`)
  const legsSideIdle = strip(`
    ......KPPPPPPK......
    ......KPPPPPPK......
    .....KooooooK.......
    .....KKKKKKKK.......`)
  const legsSideNear = strip(`
    .....KPPPPKpppK.....
    ....KPPPPK.KpppK....
    ...KooooK...KoooK...
    ...KKKKKK....KKK....`)
  const legsSideFar = strip(`
    .....KppppKPPPK.....
    ....KppppK.KPPPK....
    ...KooooK...KoooK...
    ...KKKKKK....KKK....`)

  const armIdle = ['KYYK', 'KBBK', 'KBBK', 'KSSK', 'KSSK', 'KSSK', '.KK.']
  const armForward = ['KYYK', 'KBBK', 'KBBK', 'KSSK', 'KSSK', 'KSSK', 'KSSK', '.KK.']
  const armBack = ['KYYK', 'KBBK', 'KSSK', 'KSSK', '.KK.']
  const sideArmIdle = ['.KK.', 'KYYK', 'KBBK', 'KBBK', 'KSSK', 'KSSK', 'KSSK', '.KK.']
  const sideArmBack = ['.KKK..', 'KYYYK.', 'KBBBBK', '.KBBBK', '..KSSK', '..KSSK', '...KK.']
  // Arm held straight out, one finger extended
  const pointArm = ['KKKKKKKKK.', 'KYBBSSSSSK', 'KBBBSSSKKK', 'KKKKKKKK..']

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down'
    const idle = pose === 'idle'
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 7, 20)
    if (idle && front) put(cell, pointArm, 21, 20)
    else put(cell, arm('right'), 21, 20)
    put(cell, front ? headFront : headBack, 6, idle ? 1 : 2)
    return cell
  }

  // Drawn facing left. The right view is mirrored.
  function side(view, pose) {
    const cell = grid()
    const idle = pose === 'idle'
    const near = pose === (view === 'left' ? 'stepB' : 'stepA')
    put(cell, idle ? legsSideIdle : near ? legsSideNear : legsSideFar, 6, 28)
    put(cell, bodySide, 6, 19)
    if (idle) put(cell, pointArm, 14, 20)
    else if (near) put(cell, sideArmBack, 13, 20)
    else put(cell, mirror(sideArmBack), 9, 20)
    put(cell, headSide, 6, idle ? 1 : 2)
    return view === 'left' ? cell : cell.map(row => row.reverse())
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      h..........h
      hh........hh
      .hhhhhhhhhh.
      ...ssssss...`),
    half: strip(`
      hhhhhhhhhhhh
      hWWWWWWWWWWh
      .hWWWWWWWWh.
      ..hhhhhhhh..
      ...ssssss...`),
    open: strip(`
      hhhhhhhhhhhh
      hWWWWWWWWWWh
      hWWWWWWWWWWh
      .hhhhhhhhhh.
      .hhFFFFFFhh.
      ..hhFFFFhh..
      ...hhhhhh...`)
  }
  const eye = strip(`
    ..KKKK.
    .KWKKWK
    KWWKKWW
    .WWKKWW
    .WWKKW.
    ..WWWW.`)
  const drop = strip(`
    ..w..
    ..w..
    .www.
    wWwww
    wWwww
    .www.`)
  const smallDrop = ['.w.', '.w.', 'wWw', 'www', '.w.']

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Shirt, then the open vest with reflective stripes
    shape(cell, [[23, 49], [10, 53], [4, 58], [2, 64], [62, 64], [60, 58], [54, 53], [41, 49]], { fill: 'B', stroke: 'K' })
    shape(cell, [[22, 48], [12, 52], [10, 64], [31, 64]], { fill: 'Y', stroke: 'K' })
    shape(cell, [[42, 48], [52, 52], [54, 64], [33, 64]], { fill: 'Y', stroke: 'K' })
    shape(cell, [[49, 51], [53, 53], [55, 64], [49, 64]], { fill: 'y', over: 'Y' })
    shape(cell, [[23, 50], [26, 54], [31, 64], [27, 64]], { fill: 'y', over: 'Y' })
    shape(cell, [[15, 50], [19, 49], [20, 64], [15, 64]], { fill: 'G', over: 'Yy' })
    shape(cell, [[45, 49], [49, 50], [49, 64], [44, 64]], { fill: 'G', over: 'Yy' })
    // Neck and collar
    shape(cell, [[26, 42], [38, 42], [38, 49], [32, 54], [26, 49]], { fill: 's', stroke: 'K' })
    shape(cell, [[25, 47], [32, 54], [27, 58], [21, 49]], { fill: 'W', stroke: 'K' })
    shape(cell, [[39, 47], [32, 54], [37, 58], [43, 49]], { fill: 'W', stroke: 'K' })
    // Ears, hair at the sides and face
    for (const x of [13, 51]) shape(cell, [[x - 3, 29], [x, 27], [x + 3, 29], [x + 2, 36], [x, 38], [x - 2, 36]], { fill: 's', stroke: 'K', smooth: true })
    shape(cell, [[15, 18], [15, 34], [18, 42], [25, 48], [32, 49], [39, 48], [46, 42], [49, 34], [49, 18]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 22], [48, 35], [45, 42], [38, 48], [32, 49], [38, 46], [43, 41], [46, 34], [46, 22]], { fill: 's', over: 'S' })
    shape(cell, [[15, 20], [49, 20], [49, 25], [32, 27], [15, 25]], { fill: 's', over: 'S' })
    shape(cell, [[14, 20], [19, 20], [18, 27], [16, 33], [14, 31]], { fill: 'h', stroke: 'K' })
    shape(cell, [[50, 20], [45, 20], [46, 27], [48, 33], [50, 31]], { fill: 'h', stroke: 'K' })
    // Cap
    shape(cell, [[12, 21], [12, 14], [17, 7], [25, 3], [32, 2], [39, 3], [47, 7], [52, 14], [52, 21]], { fill: 'C', stroke: 'K', smooth: true })
    shape(cell, [[46, 7], [52, 14], [52, 21], [45, 21], [46, 14]], { fill: 'c', over: 'C' })
    shape(cell, [[19, 9], [26, 5], [36, 5], [40, 8], [30, 8], [21, 12]], { fill: 'L', over: 'C' })
    line(cell, [[24, 5], [21, 11], [20, 17]], 'c')
    line(cell, [[40, 5], [43, 11], [44, 17]], 'c')
    shape(cell, [[29, 1], [35, 1], [35, 3], [29, 3]], { fill: 'c', stroke: 'K' })
    shape(cell, [[10, 22], [17, 17], [32, 15], [47, 17], [54, 22], [52, 25], [42, 22], [32, 21], [22, 22], [12, 25]], { fill: 'c', stroke: 'K', smooth: true })
    line(cell, [[18, 19], [25, 18], [32, 17], [39, 18]], 'C')
    // Cocky brows, one raised
    line(cell, [[20, 28], [23, 27], [27, 28]], 'h')
    line(cell, [[20, 27], [23, 26], [27, 27]], 'h')
    line(cell, [[37, 26], [41, 24], [45, 26]], 'h')
    line(cell, [[37, 27], [41, 25], [45, 27]], 'h')
    put(cell, eye, 20, 30)
    put(cell, mirror(eye), 37, 30)
    shape(cell, [[18, 38], [24, 38], [24, 40], [19, 40]], { fill: 'r', over: 'S' })
    shape(cell, [[40, 38], [46, 38], [45, 40], [40, 40]], { fill: 'r', over: 'Ss' })
    put(cell, ['..s..', '..ss.', '.sSss', '.ssss'], 30, 35)
    put(cell, mouths[mouth], 26, 40)
    // Sweat on the same sides as on the walking sheet
    put(cell, smallDrop, 17, 27)
    put(cell, drop, 45, 33)
    return cell
  }

  // Full figure, 64 x 96. Points off to the side and offers a brochure nobody asked for.
  function figure() {
    const cell = grid(64, 96)
    // Legs and shoes
    shape(cell, [[22, 60], [33, 60], [31, 90], [21, 90]], { fill: 'P', stroke: 'K' })
    shape(cell, [[32, 60], [43, 60], [45, 90], [35, 90]], { fill: 'P', stroke: 'K' })
    shape(cell, [[29, 64], [33, 64], [30, 90], [28, 90]], { fill: 'p', over: 'P' })
    shape(cell, [[41, 62], [43, 62], [45, 90], [42, 90]], { fill: 'p', over: 'P' })
    shape(cell, [[21, 89], [31, 89], [31, 95], [16, 95], [16, 92]], { fill: 'o', stroke: 'K' })
    shape(cell, [[35, 89], [45, 89], [50, 92], [50, 95], [35, 95]], { fill: 'o', stroke: 'K' })
    // Viewer's right arm, stretched out and pointing
    shape(cell, [[42, 35], [52, 37], [52, 44], [43, 45]], { fill: 'B', stroke: 'K' })
    shape(cell, [[52, 38], [57, 38], [57, 43], [52, 43]], { fill: 'S', stroke: 'K' })
    put(cell, strip(`
      .KKK...
      KSSKKKK
      SSSSSSS
      SSSKKKK
      SSsSK..
      SSSKK..
      KSsSK..
      .KKK...`), 55, 36)
    put(cell, ['K'], 62, 38)
    // Torso: shirt and vest
    shape(cell, [[25, 32], [19, 35], [20, 48], [20, 62], [45, 62], [44, 48], [45, 35], [39, 32]], { fill: 'Y', stroke: 'K' })
    shape(cell, [[41, 35], [45, 35], [44, 48], [45, 62], [41, 62]], { fill: 'y', over: 'Y' })
    shape(cell, [[27, 32], [37, 32], [32, 42]], { fill: 'B', stroke: 'K' })
    line(cell, [[32, 42], [32, 60]], 'K')
    for (const x of [23, 24, 25, 39, 40, 41]) line(cell, [[x, 34], [x, 60]], 'G')
    for (const y of [48, 49, 50]) {
      line(cell, [[21, y], [31, y]], 'G')
      line(cell, [[33, y], [43, y]], 'G')
    }
    line(cell, [[25, 32], [39, 32]], 'K')
    // Belt, brochures and fanny pack
    shape(cell, [[20, 57], [45, 57], [45, 61], [20, 61]], { fill: 'b', stroke: 'K' })
    shape(cell, [[24, 50], [29, 49], [31, 60], [26, 60]], { fill: 'W', stroke: 'K' })
    shape(cell, [[36, 49], [41, 50], [39, 60], [34, 60]], { fill: 'W', stroke: 'K' })
    shape(cell, [[30, 48], [35, 48], [35, 60], [30, 60]], { fill: 'g', stroke: 'K' })
    line(cell, [[26, 53], [28, 53]], 'F')
    line(cell, [[37, 53], [39, 53]], 'C')
    line(cell, [[32, 51], [33, 51]], 'W')
    shape(cell, [[23, 57], [42, 57], [43, 61], [40, 68], [25, 68], [22, 61]], { fill: 'F', stroke: 'K', smooth: true })
    line(cell, [[26, 60], [39, 60]], 'K')
    put(cell, ['W', 'W'], 38, 61)
    // Viewer's left arm holds out a folded brochure
    shape(cell, [[22, 34], [17, 36], [12, 45], [18, 49], [22, 44]], { fill: 'B', stroke: 'K' })
    shape(cell, [[12, 45], [18, 49], [15, 53], [9, 52], [8, 48]], { fill: 'S', stroke: 'K' })
    shape(cell, [[3, 34], [7, 32], [7, 46], [3, 48]], { fill: 'g', stroke: 'K' })
    shape(cell, [[7, 32], [11, 34], [11, 48], [7, 46]], { fill: 'W', stroke: 'K' })
    shape(cell, [[11, 34], [15, 32], [15, 46], [11, 48]], { fill: 'g', stroke: 'K' })
    line(cell, [[9, 37], [9, 39]], 'F')
    line(cell, [[9, 41], [9, 43]], 'C')
    put(cell, ['.KKKK.', 'KSSSSK', 'KSsSsK', 'KSSSSK', '.KKKK.'], 6, 45)
    // Head
    shape(cell, [[28, 27], [36, 27], [36, 32], [32, 36], [28, 32]], { fill: 's', stroke: 'K' })
    shape(cell, [[28, 31], [32, 36], [28, 38], [25, 32]], { fill: 'W', stroke: 'K' })
    shape(cell, [[36, 31], [32, 36], [36, 38], [39, 32]], { fill: 'W', stroke: 'K' })
    put(cell, ['.KK', 'KsS', 'KsS', 'KsS', '.KK'], 18, 18)
    put(cell, ['KK.', 'SsK', 'SsK', 'SsK', 'KK.'], 44, 18)
    shape(cell, [[21, 11], [21, 22], [24, 28], [29, 31], [35, 31], [40, 28], [43, 22], [43, 11]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 14], [43, 22], [40, 28], [35, 31], [32, 31], [38, 27], [41, 21], [41, 14]], { fill: 's', over: 'S' })
    line(cell, [[22, 15], [42, 15]], 's')
    for (const x of [22, 42]) line(cell, [[x, 14], [x, 19]], 'h')
    shape(cell, [[19, 14], [19, 9], [23, 4], [29, 1], [35, 1], [41, 4], [45, 9], [45, 14]], { fill: 'C', stroke: 'K', smooth: true })
    shape(cell, [[41, 4], [45, 9], [45, 14], [41, 14]], { fill: 'c', over: 'C' })
    shape(cell, [[25, 5], [30, 3], [36, 3], [37, 5], [30, 5], [25, 7]], { fill: 'L', over: 'C' })
    shape(cell, [[18, 14], [23, 11], [32, 10], [41, 11], [46, 14], [45, 16], [38, 14], [26, 14], [19, 16]], { fill: 'c', stroke: 'K', smooth: true })
    line(cell, [[25, 17], [28, 17]], 'h')
    line(cell, [[36, 16], [39, 16]], 'h')
    const smallEye = ['WKKW', 'WKKW', 'WKKW']
    put(cell, smallEye, 25, 19)
    put(cell, smallEye, 36, 19)
    put(cell, ['s.', 'ss'], 32, 21)
    put(cell, ['rr'], 24, 23)
    put(cell, ['rr'], 37, 23)
    put(cell, ['hhhhhhhh', 'hWWWWWWh', '.hhhhhh.'], 28, 25)
    put(cell, ['w', 'w'], 23, 17)
    put(cell, ['.w.', 'wWw', 'www', '.w.'], 40, 21)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
