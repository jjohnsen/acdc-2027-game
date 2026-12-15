// IT consultant: side-parted hair, glasses, navy blazer, red tie, laptop bag.
// The bag hangs on the character's left hip in every view.
export default ({ strip, half, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [40, 40, 56], // outline and eyes
    h: [96, 48, 32], // hair shadow
    H: [152, 88, 40], // hair
    L: [208, 136, 64], // hair highlight
    s: [224, 152, 104], // skin shadow
    S: [248, 208, 160], // skin
    W: [248, 248, 248], // white
    w: [192, 200, 216], // collar shadow
    N: [40, 56, 120], // blazer shadow
    B: [64, 96, 184], // blazer
    R: [224, 56, 48], // tie
    O: [240, 152, 48], // bag
    o: [168, 88, 32], // bag strap and shoes
    P: [104, 104, 128], // trousers and lower glasses rim
    p: [64, 64, 88], // far leg
  }

  // Top of the head, shared by the front and back views
  const hairTop = half(`
    .....KKKKK
    ...KKHHHHH
    ..KHHHLLLL
    .KHHLLLLLH
    .KHHLLHHHH
    KHHHHHHHHH
    KHHHHHHHHH`)

  // Head facing down
  const headFront = [...hairTop, ...strip(`
    KhHHhhHHHHHHHHHHHHhK
    KhHhSShhHHHHHHHHhhhK
    KhhSSSSShhhhhhhhShhK
    KhKKKKKKSSSSKKKKKKhK
    KSKWWWWKKKKKKWWWWKSK
    KSPWKKWPSSSSPWKKWPSK
    .KPWKKWPSSSSPWKKWPK.
    ..KPPPPsSSSSsPPPPK..
    ..KsSSSSSSSSSSSSsK..
    ...KsSSSSssSSSSsK...
    ....KKssSSSSssKK....`)]

  // Head facing up
  const headBack = [...hairTop, ...half(`
    KhHHHHHHHH
    KhHHHHHHHH
    KhHHHHHHHH
    KhHHHHHHHH
    KSKHHHHHHH
    KSKhHHHHHH
    .KKhHHhHHH
    ..KhhHHhHH
    ..KhhhHhhH
    ...KKhhhhh
    .....KKsSS`)]

  // Head facing left. The right view is mirrored.
  const headSide = strip(`
    ......KKKKKKKK......
    ....KKHHHHHHHHKK....
    ...KHHLLLLHHHHHHK...
    ..KHLLLLLLLHHHHHHK..
    ..KHLLHHHLLHHHHHHhK.
    .KHHHHHHHHHHHHHHHhK.
    .KHHHHHHHHHHHHHHHhK.
    .KhhHHHHHHHHHHHHHhK.
    ..KShhhHHHHhhHHHHhK.
    ..KSSSShhhHhhHHHHhK.
    ..KKKKKKSShSSShHHhK.
    ..KWWWWKKKKKSShHHhK.
    ..KWKKWPSSSsSShHhhK.
    ..KWKKWPSSSSsshhhK..
    ..KPPPPsSSSSShhhK...
    ...KSSSSSSSSshhK....
    ...KsSSSSSSssKK.....
    ....KKKssssKK.......`)

  // Blazer, shirt and tie
  const bodyFront = strip(`
    ....KNBWWRRWWBNK....
    ...KNBBBWRRWBBBNK...
    ...KNBBBWRRWBBBNK...
    ....KBBBBRRBBBBK....
    ....KBBBBRRBBBBK....
    ....KBBBBNNBBBBK....
    ....KNBBBWNBBBNK....
    ....KNBBBNNBBBNK....
    ....KNNNNNNNNNNK....`)

  // Blazer from behind
  const bodyBack = strip(`
    ....KNBBwwwwBBNK....
    ...KNBBBBBBBBBBNK...
    ...KNBBBBBBBBBBNK...
    ....KBBBBBBBBBBK....
    ....KBBBBBBBBBBK....
    ....KBBBBNNBBBBK....
    ....KNBBBNNBBBNK....
    ....KNBBBNNBBBNK....
    ....KNNNNKKNNNNK....`)

  // Blazer from the left
  const bodySide = strip(`
    .....KWWNBBBNK......
    .....KRWBBBBBNK.....
    .....KRBBBBBBNK.....
    .....KRBBBBBBNK.....
    .....KBBBBBBBNK.....
    .....KBBBBBBBNK.....
    .....KNBBBBBBNK.....
    .....KNBBBBBBNK.....
    .....KNNNNNNNNK.....`)

  // Legs seen from the front or back
  const legsIdle = strip(`
    ....KPPPPKKPPPPK....
    ....KPPPK..KPPPK....
    ....KoooK..KoooK....
    ....KKKKK..KKKKK....`)

  // Left side of the cell steps forward. Mirror it for the other step.
  const legsStep = strip(`
    ....KPPPPKKppppK....
    ....KPPPPKKoooK.....
    ....KoooK..KKK......
    ....KKKKK...........`)

  // Legs from the left
  const legsSideIdle = strip(`
    ......KPPPPPPK......
    ......KPPPPPPK......
    .....KooooooK.......
    .....KKKKKKKK.......`)

  // Near leg forward
  const legsSideNear = strip(`
    .....KPPPPKpppK.....
    ....KPPPPK.KpppK....
    ...KooooK...KoooK...
    ...KKKKKK....KKK....`)

  // Far leg forward
  const legsSideFar = strip(`
    .....KppppKPPPK.....
    ....KppppK.KPPPK....
    ...KooooK...KoooK...
    ...KKKKKK....KKK....`)

  const armIdle = ['KBBK', 'KBBK', 'KBBK', 'KBBK', 'KSSK', 'KSSK', '.KK.']
  const armForward = ['KBBK', 'KBBK', 'KBBK', 'KBBK', 'KBBK', 'KSSK', 'KSSK', '.KK.']
  const armBack = ['KNNK', 'KNNK', 'KNNK', 'KSSK', '.KK.']
  const sideArmIdle = ['.KK.', 'KBBK', 'KBBK', 'KBBK', 'KBBK', 'KSSK', 'KSSK', '.KK.']
  const sideArmBack = ['.KKK..', 'KBBBK.', 'KBBBBK', '.KBBBK', '..KSSK', '..KSSK', '...KK.']
  const bag = ['KKKKKKK', 'KOOOOOK', 'KoOOOoK', 'KOoWoOK', 'KOOOOOK', 'KKKKKKK']
  const bagEdge = ['KKK', 'OOK', 'OoK', 'OOK', 'KKK']

  // Draw the strap only on top of clothing, so outlines and hands stay intact.
  function strap(cell, points) {
    for (const [x, y] of points) if ('BNWRw'.includes(cell[y][x])) cell[y][x] = 'o'
  }

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down'
    const idle = pose === 'idle'
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    // The arm opposite the leading foot swings forward.
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 7, 20)
    put(cell, arm('right'), 21, 20)
    for (let i = 0; i < 8; i++) {
      const x = 9 + i + Math.floor(i / 3)
      strap(cell, front ? [[x, 19 + i], [x + 1, 19 + i]] : [[31 - x, 19 + i], [30 - x, 19 + i]])
    }
    put(cell, front ? bag : mirror(bag), front ? 21 : 4, idle ? 23 : 24)
    put(cell, front ? headFront : headBack, 6, idle ? 1 : 2)
    return cell
  }

  // Drawn facing left. The right view is mirrored, with most of the bag hidden.
  function side(view, pose) {
    const cell = grid()
    const bagSide = view === 'left'
    const idle = pose === 'idle'
    // Swap the steps on the left so the same foot leads stepA in every view.
    const near = pose === (bagSide ? 'stepB' : 'stepA')
    put(cell, idle ? legsSideIdle : near ? legsSideNear : legsSideFar, 6, 28)
    put(cell, bodySide, 6, 19)
    for (let i = 0; i < 8; i++) {
      const x = bagSide ? 14 + Math.floor(i / 2) : 15 - Math.floor(i / 2)
      strap(cell, [[x, 19 + i], [x + 1, 19 + i]])
    }
    if (bagSide) put(cell, bag, 16, idle ? 23 : 24)
    else put(cell, bagEdge, 19, idle ? 24 : 25)
    // The near arm swings against the near leg.
    if (idle) put(cell, sideArmIdle, 13, 20)
    else if (near) put(cell, sideArmBack, 13, 20)
    else put(cell, mirror(sideArmBack), 9, 20)
    put(cell, headSide, 6, idle ? 1 : 2)
    return bagSide ? cell : cell.map(row => row.reverse())
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      h......h
      .hhhhhh.
      ..ssss..`),
    half: strip(`
      hhhhhhhh
      hWWWWWWh
      .hhhhhh.
      ..ssss..`),
    open: strip(`
      hhhhhhhh
      hWWWWWWh
      hhhhhhhh
      hhRRRRhh
      .hRRRRh.
      ..hhhh..`)
  }
  const eye = strip(`
    .KKKKK.
    KWWKKWK
    .WWKKW.
    .WWKKW.
    ..WKKW.`)
  const lens = strip(`
    .KKKKKKKKKKK.
    KK.........KK
    K...........K
    K...........K
    K...........K
    K...........K
    K...........K
    K...........K
    PP.........PP
    .PPPPPPPPPPP.`)

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Blazer, shirt, tie and bag strap
    shape(cell, [[23, 49], [10, 53], [4, 58], [2, 64], [62, 64], [60, 58], [54, 53], [41, 49]], { fill: 'B', stroke: 'K' })
    shape(cell, [[7, 55], [3, 58], [1, 64], [13, 64]], { fill: 'N', over: 'B' })
    shape(cell, [[57, 55], [61, 58], [63, 64], [50, 64]], { fill: 'N', over: 'B' })
    shape(cell, [[12, 52], [17, 50], [31, 64], [23, 64]], { fill: 'o', stroke: 'K', over: 'BN' })
    shape(cell, [[24, 50], [41, 50], [37, 64], [27, 64]], { fill: 'W' })
    shape(cell, [[29, 52], [35, 52], [34, 56], [36, 64], [28, 64], [30, 56]], { fill: 'R', stroke: 'K' })
    shape(cell, [[23, 48], [17, 52], [21, 56], [19, 58], [28, 64]], { fill: 'N', stroke: 'K' })
    shape(cell, [[41, 48], [47, 52], [43, 56], [45, 58], [36, 64]], { fill: 'N', stroke: 'K' })
    shape(cell, [[26, 42], [38, 42], [38, 49], [32, 53], [26, 49]], { fill: 's', stroke: 'K' })
    shape(cell, [[25, 47], [32, 53], [27, 56], [22, 49]], { fill: 'W', stroke: 'K' })
    shape(cell, [[39, 47], [32, 53], [37, 56], [42, 49]], { fill: 'W', stroke: 'K' })
    // Head
    for (const x of [13, 51]) shape(cell, [[x - 3, 29], [x, 27], [x + 3, 29], [x + 2, 36], [x, 38], [x - 2, 36]], { fill: 's', stroke: 'K', smooth: true })
    shape(cell, [[15, 20], [15, 34], [18, 42], [25, 48], [32, 49], [39, 48], [46, 42], [49, 34], [49, 20], [32, 10]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 22], [48, 35], [45, 42], [38, 48], [32, 49], [38, 46], [43, 41], [46, 34], [46, 22]], { fill: 's', over: 'S' })
    shape(cell, [[16, 20], [48, 20], [48, 25], [38, 24], [26, 22], [17, 26]], { fill: 's', over: 'S' })
    // Side-parted hair
    shape(cell, [[13, 31], [10, 21], [13, 11], [22, 4], [34, 2], [45, 6], [52, 14], [53, 23], [51, 31], [48, 27], [47, 21], [39, 22], [29, 19], [23, 14], [21, 19], [17, 23], [15, 27]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[51, 12], [53, 23], [51, 30], [48, 26], [47, 20], [39, 21], [29, 18], [24, 14], [34, 17], [44, 17]], { fill: 'h', over: 'H' })
    shape(cell, [[11, 20], [13, 30], [16, 24], [14, 20]], { fill: 'h', over: 'H' })
    shape(cell, [[25, 9], [35, 6], [43, 9], [46, 13], [38, 10], [29, 11]], { fill: 'L', over: 'H' })
    shape(cell, [[15, 13], [20, 8], [19, 13], [15, 18]], { fill: 'L', over: 'H' })
    line(cell, [[23, 13], [21, 8]], 'h')
    // Face
    line(cell, [[20, 25], [23, 24], [27, 25]], 'h')
    line(cell, [[37, 25], [41, 24], [44, 25]], 'h')
    put(cell, eye, 20, 29)
    put(cell, mirror(eye), 37, 29)
    put(cell, lens, 17, 27)
    put(cell, lens, 34, 27)
    line(cell, [[30, 30], [33, 30]], 'K')
    line(cell, [[15, 29], [17, 30]], 'K')
    line(cell, [[47, 30], [49, 29]], 'K')
    put(cell, ['.s.', '.ss', 'sss'], 31, 35)
    put(cell, mouths[mouth], 28, 41)
    return cell
  }

  // Full figure for trainer cards and battles, 64 x 96.
  function figure() {
    const cell = grid(64, 96)
    // Legs and shoes
    shape(cell, [[22, 58], [33, 58], [31, 90], [21, 90]], { fill: 'P', stroke: 'K' })
    shape(cell, [[32, 58], [43, 58], [45, 90], [35, 90]], { fill: 'P', stroke: 'K' })
    shape(cell, [[29, 62], [33, 62], [30, 90], [28, 90]], { fill: 'p', over: 'P' })
    shape(cell, [[41, 60], [43, 60], [45, 90], [42, 90]], { fill: 'p', over: 'P' })
    shape(cell, [[21, 89], [31, 89], [31, 95], [16, 95], [16, 92]], { fill: 'o', stroke: 'K' })
    shape(cell, [[35, 89], [45, 89], [50, 92], [50, 95], [35, 95]], { fill: 'o', stroke: 'K' })
    // Torso
    shape(cell, [[25, 32], [18, 35], [20, 48], [19, 64], [46, 64], [44, 48], [46, 35], [39, 32]], { fill: 'B', stroke: 'K' })
    shape(cell, [[41, 36], [45, 36], [44, 48], [46, 64], [40, 64], [41, 48]], { fill: 'N', over: 'B' })
    shape(cell, [[27, 34], [38, 34], [37, 42], [33, 50], [31, 50], [27, 42]], { fill: 'W' })
    shape(cell, [[25, 31], [21, 34], [23, 41], [32, 52], [32, 48], [27, 38]], { fill: 'N' })
    shape(cell, [[39, 31], [43, 34], [41, 41], [32, 52], [32, 48], [37, 38]], { fill: 'N' })
    line(cell, [[26, 33], [27, 39], [32, 49], [37, 39], [38, 33]], 'K')
    put(cell, ['KRRRK', 'KRRRK', '.KRK.', 'KRRRK', 'KRRRK', 'KRRRK', 'KRRRK', 'KRRRK', 'KRRRK', 'KRRRK', '.KRK.', '..K..'], 30, 35)
    line(cell, [[32, 51], [32, 64]], 'K')
    put(cell, ['W', '.', '.', '.', 'W'], 30, 53)
    // Strap and bag on the character's left hip
    shape(cell, [[20, 35], [23, 34], [46, 57], [44, 60]], { fill: 'o', stroke: 'K' })
    // Left arm rests on the bag
    shape(cell, [[44, 34], [49, 37], [52, 48], [51, 58], [46, 58], [46, 48], [43, 41]], { fill: 'B', stroke: 'K' })
    shape(cell, [[49, 40], [51, 48], [50, 57], [48, 57], [49, 48]], { fill: 'N', over: 'B' })
    shape(cell, [[41, 58], [57, 58], [57, 72], [41, 72]], { fill: 'O', stroke: 'K' })
    shape(cell, [[41, 58], [57, 58], [55, 64], [43, 64]], { fill: 'O', stroke: 'o' })
    line(cell, [[41, 58], [57, 58], [57, 72], [41, 72], [41, 58]], 'K')
    put(cell, ['KKKK', 'KWWK', 'KKKK'], 47, 63)
    shape(cell, [[46, 55], [51, 55], [52, 59], [50, 61], [46, 60]], { fill: 'S', stroke: 'K' })
    // Right arm is raised with a cup of coffee
    shape(cell, [[20, 34], [15, 37], [8, 49], [11, 54], [17, 53], [22, 45]], { fill: 'B', stroke: 'K' })
    shape(cell, [[9, 49], [11, 53], [17, 52], [18, 49]], { fill: 'N', over: 'B' })
    shape(cell, [[10, 43], [8, 50], [15, 51], [18, 43]], { fill: 'B', stroke: 'K' })
    shape(cell, [[10, 37], [18, 37], [18, 43], [10, 43]], { fill: 'S', stroke: 'K' })
    put(cell, strip(`
      .KKKKKKK.
      KwwwwwwwK
      KKKKKKKKK
      KWWWWWWWK
      KWWWWWWWK
      .KoooooK.
      .KoooooK.
      .KoooooK.
      .KoooooK.
      .KWWWWWK.
      .KWWWWWK.
      ..KKKKK..`), 8, 29)
    put(cell, ['KKKK.', 'SSSSK', 'KKKKK', 'SSSSK', 'KKKK.'], 14, 35)
    // Head
    shape(cell, [[28, 27], [36, 27], [36, 32], [32, 35], [28, 32]], { fill: 's', stroke: 'K' })
    shape(cell, [[28, 31], [32, 35], [28, 37], [25, 32]], { fill: 'W', stroke: 'K' })
    shape(cell, [[36, 31], [32, 35], [36, 37], [39, 32]], { fill: 'W', stroke: 'K' })
    put(cell, ['.KK', 'KsS', 'KsS', 'KsS', '.KK'], 18, 18)
    put(cell, ['KK.', 'SsK', 'SsK', 'SsK', 'KK.'], 44, 18)
    shape(cell, [[21, 12], [21, 22], [24, 28], [29, 31], [35, 31], [40, 28], [43, 22], [43, 12], [32, 7]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 14], [43, 22], [40, 28], [35, 31], [32, 31], [38, 27], [41, 21], [41, 14]], { fill: 's', over: 'S' })
    shape(cell, [[20, 20], [18, 13], [20, 6], [27, 1], [36, 1], [43, 5], [46, 12], [45, 20], [42, 17], [41, 13], [35, 14], [29, 12], [26, 9], [24, 13], [21, 16]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[44, 7], [46, 13], [44, 19], [42, 16], [41, 12], [35, 13], [28, 10], [37, 11]], { fill: 'h', over: 'H' })
    shape(cell, [[28, 5], [35, 3], [40, 6], [34, 6]], { fill: 'L', over: 'H' })
    const smallLens = ['KKKKKKKK', 'KSSSSSSK', 'KSWKKWSK', 'KSWKKWSK', 'KSSSSSSK', '.PPPPPP.']
    put(cell, smallLens, 23, 17)
    put(cell, smallLens, 34, 17)
    line(cell, [[31, 18], [33, 18]], 'K')
    put(cell, ['s', 's'], 32, 22)
    put(cell, ['h....h', '.hhhh.'], 29, 25)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
