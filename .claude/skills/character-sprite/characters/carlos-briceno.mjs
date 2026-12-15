// Carlos Briceno: glossy black textured quiff with short sides, stubble, big smile,
// loose open-collar black shirt with rolled sleeves, silver chain, dark jeans.
export default ({ strip, half, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [14, 12, 20], // outline and eyes
    h: [32, 28, 40], // hair shadow, mouth line
    H: [52, 46, 62], // hair
    L: [128, 126, 156], // hair shine
    s: [184, 116, 76], // skin shadow
    S: [226, 164, 114], // skin
    t: [172, 120, 90], // stubble
    e: [112, 64, 40], // brown eyes
    W: [248, 248, 248], // teeth
    N: [36, 36, 50], // shirt shadow
    B: [62, 62, 82], // black shirt
    C: [216, 226, 240], // silver chain
    R: [200, 72, 72], // tongue
    P: [64, 84, 132], // jeans
    p: [44, 58, 96], // far leg
    o: [140, 90, 56] // shoes
  }

  const headFront = strip(`
    ......KKK.KKKKK.....
    ....KKHHLKHHHLHKK...
    ...KHHLLHHHLLHHHHK..
    ..KHHLLHHHLLHHHHHhK.
    ..KHHLHHHHLHHHHHhhK.
    .KhHHHHHHHHHHHHHHhK.
    .KhHHhhHHHhhHHHhhhK.
    .KhhSSShhhSSShhShhK.
    .KhSSSSSSSSSSSSSShK.
    .KhSKKKSSSSSSKKKShK.
    KSKSSSSSSSSSSSSSSKSK
    KSSSWKKSSSSSSKKWSSSK
    KsSSWKKSSSSSSKKWSSsK
    .KsSSSSSSssSSSSSSsK.
    ..KtSSSSSSSSSSSStK..
    ..KttShWWWWWWhSttK..
    ...KtttShhhhStttK...
    ....KKttttttttKK....`)

  const headBack = strip(`
    ......KKK.KKKKK.....
    ....KKHHLKHHHLHKK...
    ...KHHLLHHHLLHHHHK..
    ..KHHLLHHHLLHHHHHhK.
    ..KHHLHHHHLHHHHHhhK.
    .KhHHHHHHHHHHHHHHhK.
    .KhHHHHHHHHHHHHHHhK.
    .KhHHHHHHHHHHHHHHhK.
    .KhHHHhHHHHHHhHHHhK.
    .KhHHHhHHHHHHhHHHhK.
    KSKHHHHhHHHHhHHHHKSK
    KSKhHHHHHHHHHHHHhKSK
    KsKhHHHhHHHHhHHHhKsK
    .KKhhHHHHHHHHHHhhKK.
    ...KhhhHHHHHHhhhK...
    ...KhhhhhhhhhhhhK...
    ....KKshhhhhhsKK....
    ......KsSSSSsK......`)

  const headSide = strip(`
    ....KKKK.KKKK.......
    ..KKHHHLKHHHLKKK....
    .KHHLLHHHLLHHHHHK...
    .KHLLHHHLLHHHHHHHK..
    .KHHHHHHHHHHHHHHHhK.
    ..KhHHHhHHHHHHHHHhK.
    ..KShhhhhHHHHHHHHhK.
    ..KSSSSSShhHHHHHHhK.
    ..KSSSSSSShHHHHHHhK.
    ..KSKKKSSShHHHHHHhK.
    ..KSSSSSSShSSHHHHhK.
    ..KSKWSSSSSSsSHHHhK.
    ..SSKWSSSSSSsSHHhhK.
    ..KSSSSSSSSSSShhhK..
    ..KtSSSSSSStsShhK...
    ..KhWWWSStttsSKK....
    ...KtttttttssK......
    ....KKttttsssK......`)

  const bodyFront = strip(`
    ....KNBKsCCsKBNK....
    ...KNBBBKSSKBBBNK...
    ...KNBBBBKKBBBBNK...
    ....KBBBBBNBBBBK....
    ....KBBBBBNBBBBK....
    ....KBBBBBNBBBBK....
    ....KNBBBBNBBBNK....
    ....KNBBBBNBBBNK....
    ....KNNNNNNNNNNK....`)

  const bodyBack = strip(`
    ....KNNNNNNNNNNK....
    ...KNBBBBBBBBBBNK...
    ...KNBBBBBBBBBBNK...
    ....KBBBBBBBBBBK....
    ....KBBBBBBBBBBK....
    ....KBBBBBBBBBBK....
    ....KNBBBBBBBBNK....
    ....KNBBBBBBBBNK....
    ....KNNNNNNNNNNK....`)

  const bodySide = strip(`
    .....KCKBBBBNK......
    .....KSKBBBBBNK.....
    .....KKBBBBBBNK.....
    .....KBBBBBBBNK.....
    .....KBBBBBBBNK.....
    .....KBBBBBBBNK.....
    .....KNBBBBBBNK.....
    .....KNBBBBBBNK.....
    .....KNNNNNNNNK.....`)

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

  // Sleeves are rolled to the elbow.
  const armIdle = ['KBBK', 'KBBK', 'KNNK', 'KSSK', 'KSSK', 'KSSK', '.KK.']
  const armForward = ['KBBK', 'KBBK', 'KBBK', 'KNNK', 'KSSK', 'KSSK', 'KSSK', '.KK.']
  const armBack = ['KNNK', 'KNNK', 'KssK', 'KssK', '.KK.']
  const sideArmIdle = ['.KK.', 'KBBK', 'KBBK', 'KNNK', 'KSSK', 'KSSK', 'KSSK', '.KK.']
  const sideArmBack = ['.KKK..', 'KBBBK.', 'KBBBNK', '.KNNSK', '..KSSK', '..KSSK', '...KK.']

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down'
    const idle = pose === 'idle'
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 7, 20)
    put(cell, arm('right'), 21, 20)
    put(cell, front ? headFront : headBack, 6, idle ? 1 : 2)
    return cell
  }

  function side(view, pose) {
    const cell = grid()
    const idle = pose === 'idle'
    const near = pose === (view === 'left' ? 'stepB' : 'stepA')
    put(cell, idle ? legsSideIdle : near ? legsSideNear : legsSideFar, 6, 28)
    put(cell, bodySide, 6, 19)
    if (idle) put(cell, sideArmIdle, 13, 20)
    else if (near) put(cell, sideArmBack, 13, 20)
    else put(cell, mirror(sideArmBack), 9, 20)
    put(cell, headSide, 6, idle ? 1 : 2)
    return view === 'left' ? cell : cell.map(row => row.reverse())
  }

  // Only the mouth changes between portrait frames.
  const mouths = {
    closed: strip(`
      h..........h
      .hh......hh.
      ...hhhhhh...
      ....ssss....`),
    half: strip(`
      hhhhhhhhhhhh
      hWWWWWWWWWWh
      .hWWWWWWWWh.
      ..hhhhhhhh..`),
    open: strip(`
      hhhhhhhhhhhh
      hWWWWWWWWWWh
      .hWWWWWWWWh.
      .hhRRRRRRhh.
      ..hhRRRRhh..
      ....hhhh....`)
  }
  const eye = strip(`
    .KKKKK.
    KWeKeWK
    .WKKKW.
    ..sss..`)

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Loose shirt, open at the neck
    shape(cell, [[23, 49], [11, 53], [5, 58], [3, 64], [61, 64], [59, 58], [53, 53], [41, 49]], { fill: 'B', stroke: 'K' })
    shape(cell, [[8, 56], [4, 59], [2, 64], [14, 64]], { fill: 'N', over: 'B' })
    shape(cell, [[56, 56], [60, 59], [62, 64], [50, 64]], { fill: 'N', over: 'B' })
    line(cell, [[14, 58], [17, 63]], 'N')
    line(cell, [[49, 58], [46, 63]], 'N')
    shape(cell, [[25, 42], [39, 42], [40, 50], [32, 62], [24, 50]], { fill: 'S', stroke: 'K' })
    shape(cell, [[25, 42], [39, 42], [39, 50], [32, 53], [25, 50]], { fill: 's', over: 'S' })
    line(cell, [[26, 52], [29, 56], [32, 57], [35, 56], [38, 52]], 'C')
    shape(cell, [[24, 46], [19, 51], [23, 61], [32, 63], [25, 52]], { fill: 'B', stroke: 'K' })
    shape(cell, [[40, 46], [45, 51], [41, 61], [32, 63], [39, 52]], { fill: 'B', stroke: 'K' })
    // Head
    for (const x of [13, 51]) shape(cell, [[x - 2, 29], [x, 27], [x + 3, 29], [x + 2, 36], [x, 38], [x - 2, 35]], { fill: 's', stroke: 'K', smooth: true })
    shape(cell, [[15, 18], [15, 34], [18, 42], [25, 48], [32, 50], [39, 48], [46, 42], [49, 34], [49, 18], [32, 10]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 22], [48, 35], [45, 42], [40, 46], [43, 40], [46, 34], [46, 22]], { fill: 's', over: 'S' })
    // Stubble
    shape(cell, [[15, 33], [18, 42], [25, 48], [32, 50], [39, 48], [46, 42], [49, 33], [45, 38], [41, 42], [38, 38], [32, 37], [26, 38], [23, 42], [19, 38]], { fill: 't', over: 'Ss' })
    // Glossy quiff, short at the sides
    shape(cell, [[15, 29], [13, 23], [12, 15], [15, 9], [19, 9], [20, 4], [25, 5], [29, 1], [33, 4], [39, 1], [41, 4], [47, 4], [47, 8], [51, 10], [52, 16], [51, 23], [49, 29], [48, 21], [45, 16], [41, 18], [37, 15], [32, 17], [28, 14], [23, 17], [19, 16], [16, 21]], { fill: 'H', stroke: 'K' })
    shape(cell, [[12, 14], [13, 24], [15, 28], [16, 20], [18, 15]], { fill: 'h', over: 'H' })
    shape(cell, [[52, 12], [51, 24], [49, 28], [48, 20], [44, 14]], { fill: 'h', over: 'H' })
    for (const [a, b, c] of [
      [[18, 14], [19, 11], [23, 8]], [[24, 14], [25, 10], [29, 5]], [[25, 14], [26, 10], [30, 5]],
      [[32, 14], [33, 10], [38, 5]], [[33, 14], [34, 10], [39, 5]], [[40, 14], [41, 11], [45, 7]]
    ]) line(cell, [a, b, c], 'L')
    for (const [a, b, c] of [
      [[21, 15], [22, 12], [26, 8]], [[29, 13], [30, 10], [34, 6]], [[37, 13], [38, 10], [42, 6]]
    ]) line(cell, [a, b, c], 'h')
    // Face
    for (const y of [24, 25]) {
      line(cell, [[20, y + 1], [23, y], [28, y + 1]], 'h')
      line(cell, [[36, y + 1], [41, y], [44, y + 1]], 'h')
    }
    put(cell, eye, 21, 29)
    put(cell, eye, 37, 29)
    put(cell, ['.s..', '.ss.', 'ssss'], 31, 33)
    put(cell, mouths[mouth], 26, 40)
    return cell
  }

  function figure() {
    const cell = grid(64, 96)
    // Jeans and shoes
    shape(cell, [[22, 58], [33, 58], [31, 90], [21, 90]], { fill: 'P', stroke: 'K' })
    shape(cell, [[32, 58], [43, 58], [45, 90], [35, 90]], { fill: 'P', stroke: 'K' })
    shape(cell, [[29, 62], [33, 62], [30, 90], [28, 90]], { fill: 'p', over: 'P' })
    shape(cell, [[41, 60], [43, 60], [45, 90], [42, 90]], { fill: 'p', over: 'P' })
    shape(cell, [[21, 89], [31, 89], [31, 95], [16, 95], [16, 92]], { fill: 'o', stroke: 'K' })
    shape(cell, [[35, 89], [45, 89], [50, 92], [50, 95], [35, 95]], { fill: 'o', stroke: 'K' })
    // His left hand is in the back pocket, so the shirt covers it
    shape(cell, [[47, 48], [52, 49], [47, 61], [42, 63], [41, 59], [45, 56]], { fill: 'S', stroke: 'K' })
    // Loose shirt worn over the jeans
    shape(cell, [[26, 32], [18, 35], [20, 48], [19, 63], [25, 65], [32, 63], [39, 65], [45, 63], [44, 48], [46, 35], [38, 32]], { fill: 'B', stroke: 'K' })
    shape(cell, [[41, 38], [45, 38], [44, 48], [45, 64], [40, 64], [42, 50]], { fill: 'N', over: 'B' })
    line(cell, [[23, 47], [26, 51]], 'N')
    line(cell, [[22, 57], [25, 54]], 'N')
    line(cell, [[32, 43], [32, 62]], 'N')
    for (const y of [47, 52, 57]) put(cell, ['C'], 33, y)
    // His right arm hangs loose
    shape(cell, [[20, 34], [15, 38], [13, 48], [19, 49], [22, 41]], { fill: 'B', stroke: 'K' })
    shape(cell, [[14, 49], [19, 49], [18, 59], [19, 64], [16, 66], [13, 64], [13, 58]], { fill: 'S', stroke: 'K' })
    shape(cell, [[12, 46], [20, 47], [20, 50], [12, 49]], { fill: 'N', stroke: 'K' })
    shape(cell, [[44, 34], [49, 38], [53, 48], [47, 50], [42, 41]], { fill: 'B', stroke: 'K' })
    shape(cell, [[46, 48], [53, 46], [53, 49], [47, 51]], { fill: 'N', stroke: 'K' })
    // Neck, chain and collar
    shape(cell, [[28, 27], [36, 27], [37, 34], [32, 42], [27, 34]], { fill: 'S', stroke: 'K' })
    shape(cell, [[28, 27], [36, 27], [36, 33], [32, 35], [28, 33]], { fill: 's', over: 'S' })
    line(cell, [[28, 35], [30, 37], [32, 38], [34, 37], [36, 35]], 'C')
    shape(cell, [[27, 31], [23, 34], [26, 41], [32, 43], [28, 36]], { fill: 'B', stroke: 'K' })
    shape(cell, [[37, 31], [41, 34], [38, 41], [32, 43], [36, 36]], { fill: 'B', stroke: 'K' })
    // Head
    put(cell, ['.KK', 'KsS', 'KsS', 'KsS', '.KK'], 18, 18)
    put(cell, ['KK.', 'SsK', 'SsK', 'SsK', 'KK.'], 44, 18)
    shape(cell, [[21, 12], [21, 22], [24, 28], [29, 31], [35, 31], [40, 28], [43, 22], [43, 12], [32, 7]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 14], [43, 22], [40, 28], [38, 28], [41, 21], [41, 14]], { fill: 's', over: 'S' })
    shape(cell, [[21, 21], [24, 28], [29, 31], [35, 31], [40, 28], [43, 21], [39, 25], [36, 23], [28, 23], [25, 25]], { fill: 't', over: 'Ss' })
    shape(cell, [[21, 19], [19, 14], [20, 7], [23, 7], [24, 3], [28, 4], [31, 1], [34, 3], [38, 1], [40, 4], [43, 4], [45, 8], [45, 14], [43, 19], [42, 13], [39, 11], [35, 12], [31, 10], [27, 12], [23, 12]], { fill: 'H', stroke: 'K' })
    for (const x of [24, 30, 36]) line(cell, [[x, 10], [x + 1, 7], [x + 3, 5]], 'L')
    line(cell, [[25, 16], [28, 16]], 'h')
    line(cell, [[36, 16], [39, 16]], 'h')
    put(cell, ['KKKK', 'WKKW', 'WKKW'], 25, 18)
    put(cell, ['KKKK', 'WKKW', 'WKKW'], 36, 18)
    put(cell, ['s.', 'ss'], 32, 21)
    put(cell, ['hhhhhhhh', 'hWWWWWWh', '.hhhhhh.'], 28, 25)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
