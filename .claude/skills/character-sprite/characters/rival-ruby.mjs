// Rival Ruby: red ponytail, purple hoodie, headphones.
// The ponytail hangs on the character's left in the front and side views and in the middle from behind.
export default ({ strip, half, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [40, 24, 48], // outline and eyes
    h: [128, 24, 40], // hair shadow
    H: [208, 40, 48], // hair
    L: [248, 104, 80], // hair highlight
    s: [224, 152, 120], // skin shadow
    S: [252, 212, 176], // skin
    W: [248, 248, 248], // white
    w: [192, 200, 216], // light grey
    V: [88, 56, 152], // hoodie shadow
    U: [136, 96, 216], // hoodie
    P: [64, 84, 150], // jeans
    p: [44, 56, 100], // far leg
    o: [236, 236, 244], // sneakers
    D: [56, 56, 80], // headphones
    Y: [248, 208, 48], // accent yellow
    M: [232, 72, 176], // sneaker soles
    R: [240, 56, 56] // pokeball and open mouth
  }

  // Pad a symmetric row to the width of the head
  const ctr = (s, w = 20) => '.'.repeat((w - s.length) / 2) + s + '.'.repeat((w - s.length) / 2)
  const rows = (w, ...list) => strip(list.map(s => (s.length === w ? s : ctr(s, w))).join('\n'))

  const hairTop = rows(20,
    '......KKKKKKKK......',
    '....KKHHHHHHHHKK....',
    '...KHHHLLLLHHHHHK...',
    '..KDDDDDDDDDDDDDDK..',
    '.KDHHHLLLLHHHHHHHDK.',
    'KDHHHHHHHHHHHHHHHHDK',
    'KhHHHHHHHHHHHHHHHHhK')

  // Head facing down
  const headFront = [...hairTop, ...rows(20,
    'KhHHHHHHHHHHHHHHHHhK',
    'KhHSSSSSSSSHHHHHHhhK',
    'KSSSSSSSSSSSSSSSSSSK',
    'KSSSKKSSSSSSSSKKSSSK',
    'KSSSKWSSSSSSSSWKSSSK',
    'KSSsSSSSSSSSSSSSsSSK',
    '.KSSSSSSSSSSSSSSSSK.',
    '..KSSSSSSKKSSSSSSK..',
    '..KsSSSSSSSSSSSSsK..',
    '...KsSSSSSSSSSSsK...',
    '....KKssSSSSssKK....')]

  // Head facing up
  const headBack = [...hairTop, ...rows(20,
    'KhHHHHHHHHHHHHHHHHhK',
    'KhHHHHHHHHHHHHHHHHhK',
    'KhHHHHHHHHHHHHHHHHhK',
    'KhHHHHHHHHHHHHHHHHhK',
    'KhhHHHHHHHHHHHHHHhhK',
    '.KhHHHHHHHHHHHHHHhK.',
    '..KhhHHHHHHHHHHhhK..',
    '..KhhhHHHHHHHHhhhK..',
    '...KhhhhhhhhhhhhK...',
    '....KKhhhhhhhhKK....',
    '......KKssssKK......')]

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
    ..KSKKSSSSSShhHHhK..
    ..KSKWSSSSSSShhHhK..
    ..KSSSSSSSSSsshhK...
    ..KSSSSSSSSSsshhK...
    ..KsSSSSSSSsshhK....
    ...KsSSSSSSssKK.....
    ...KKsSSSSssK.......
    .....KKssssKK.......`)

  const cup = strip(`
    .KKK
    KDDK
    KDYK
    KDYK
    KDDK
    .KKK`)
  const cupSide = strip(`
    .KKKK.
    KDDDDK
    KDYYDK
    KDYYDK
    KDDDDK
    .KKKK.`)
  const ponyFront = strip(`
    .KKK.
    KYYYK
    KHLHK
    KHHHK
    .KHhK
    .KHhK
    ..KhK
    ..KK.`)
  const ponySide = strip(`
    ..KKK
    .KYYK
    KHHHK
    KHLHK
    KHHhK
    .KHhK
    .KHhK
    ..KhK
    ..KK.`)
  const ponyBack = strip(`
    .YYYY.
    .HLLH.
    .HHHh.
    .HHHh.
    .HHHh.
    .HHhh.
    .HHhh.
    .HHhK.
    ..HhK.
    ..hhK.
    ...KK.`)

  // Hoodie from the front
  const bodyFront = rows(20,
    'KVUUUSSSSSSUUUVK',
    'KVUUUUUWSSWUUUUUVK',
    'KVUUUUUWUUWUUUUUVK',
    'KUUUUUWUUWUUUUUK',
    'KUUVVVVVVVVVVUUK',
    'KUUVUUUUUUUUVUUK',
    'KUUVUUUUUUUUVUUK',
    'KUUVVVVVVVVVVUUK',
    'KVVVVVVVVVVVVVVK')

  // Hoodie from behind
  const bodyBack = rows(20,
    'KVUUUVVVVVVUUUVK',
    'KVUUUUVVVVVVVVUUVK',
    'KUUUUUUVVVVUUUUUUK',
    'KUUUUUUUUUUUUUUK',
    'KUUUUUUUUUUUUUUK',
    'KUUUUUUUUUUUUUUK',
    'KUUUUUUUUUUUUUUK',
    'KUUUUUUUUUUUUUUK',
    'KVVVVVVVVVVVVVVK')

  // Hoodie from the left
  const bodySide = strip(`
    .....KUUUUUUVK......
    .....KUWUUUUVK......
    .....KUWUUUUVK......
    .....KUUUUUUVK......
    .....KUVVVUUVK......
    .....KUVUUUUVK......
    .....KUVUUUUVK......
    .....KUUUUUUVK......
    .....KVVVVVVVK......`)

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

  const armIdle = ['KUUK', 'KUUK', 'KUUK', 'KUUK', 'KSSK', 'KSSK', '.KK.']
  const armForward = ['KUUK', 'KUUK', 'KUUK', 'KUUK', 'KUUK', 'KSSK', 'KSSK', '.KK.']
  const armBack = ['KVVK', 'KVVK', 'KVVK', 'KSSK', '.KK.']
  const sideArmIdle = ['.KK.', 'KUUK', 'KUUK', 'KUUK', 'KUUK', 'KSSK', 'KSSK', '.KK.']
  const sideArmBack = ['.KKK..', 'KUUUK.', 'KUUUUK', '.KUUUK', '..KSSK', '..KSSK', '...KK.']
  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down'
    const idle = pose === 'idle'
    const hy = idle ? 1 : 2
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 7, 20)
    put(cell, arm('right'), 21, 20)
    if (front) {
      put(cell, ponyFront, 25, hy + 2)
      put(cell, headFront, 6, hy)
      put(cell, cup, 3, hy + 6)
      put(cell, mirror(cup), 25, hy + 6)
    } else {
      put(cell, headBack, 6, hy)
      put(cell, cup, 3, hy + 6)
      put(cell, mirror(cup), 25, hy + 6)
      put(cell, ponyBack, 13, hy + 3)
    }
    return cell
  }

  function side(view, pose) {
    const cell = grid()
    const facingLeft = view === 'left'
    const idle = pose === 'idle'
    const hy = idle ? 1 : 2
    const near = pose === (facingLeft ? 'stepB' : 'stepA')
    put(cell, idle ? legsSideIdle : near ? legsSideNear : legsSideFar, 6, 28)
    put(cell, bodySide, 6, 19)
    if (idle) put(cell, sideArmIdle, 13, 20)
    else if (near) put(cell, sideArmBack, 13, 20)
    else put(cell, mirror(sideArmBack), 9, 20)
    put(cell, ponySide, 22, hy + 3)
    put(cell, headSide, 6, hy)
    for (let y = hy + 1; y <= hy + 5; y++) { cell[y][17] = 'D'; cell[y][18] = 'D' }
    put(cell, cupSide, 15, hy + 6)
    return facingLeft ? cell : cell.map(row => row.reverse())
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      ......hh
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

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Ponytail behind the head
    shape(cell, [[48, 14], [55, 12], [60, 20], [61, 34], [58, 48], [52, 52], [53, 40], [52, 28], [47, 22]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[58, 24], [60, 34], [57, 46], [55, 46], [57, 34]], { fill: 'h', over: 'H' })
    shape(cell, [[47, 14], [52, 12], [53, 21], [48, 22]], { fill: 'Y', stroke: 'K' })
    // Hoodie
    shape(cell, [[23, 49], [10, 53], [4, 58], [2, 64], [62, 64], [60, 58], [54, 53], [41, 49]], { fill: 'U', stroke: 'K' })
    shape(cell, [[7, 55], [3, 58], [1, 64], [13, 64]], { fill: 'V', over: 'U' })
    shape(cell, [[57, 55], [61, 58], [63, 64], [50, 64]], { fill: 'V', over: 'U' })
    shape(cell, [[26, 42], [38, 42], [38, 49], [32, 53], [26, 49]], { fill: 's', stroke: 'K' })
    shape(cell, [[23, 46], [15, 50], [17, 57], [25, 64], [32, 55]], { fill: 'V', stroke: 'K' })
    shape(cell, [[41, 46], [49, 50], [47, 57], [39, 64], [32, 55]], { fill: 'V', stroke: 'K' })
    shape(cell, [[26, 47], [32, 54], [38, 47], [32, 51]], { fill: 's', over: 'V' })
    line(cell, [[28, 54], [27, 64]], 'W')
    line(cell, [[36, 54], [37, 64]], 'W')
    // Head
    for (const x of [13, 51]) shape(cell, [[x - 3, 29], [x, 27], [x + 3, 29], [x + 2, 36], [x, 38], [x - 2, 36]], { fill: 's', stroke: 'K', smooth: true })
    shape(cell, [[15, 20], [15, 34], [18, 42], [25, 48], [32, 49], [39, 48], [46, 42], [49, 34], [49, 20], [32, 10]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 22], [48, 35], [45, 42], [38, 48], [32, 49], [38, 46], [43, 41], [46, 34], [46, 22]], { fill: 's', over: 'S' })
    shape(cell, [[16, 20], [48, 20], [48, 25], [38, 24], [26, 22], [17, 26]], { fill: 's', over: 'S' })
    // Hair
    shape(cell, [[13, 31], [10, 21], [13, 11], [22, 4], [34, 2], [45, 6], [52, 14], [53, 23], [51, 31], [48, 27], [47, 21], [39, 22], [29, 19], [23, 14], [21, 19], [17, 23], [15, 27]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[51, 12], [53, 23], [51, 30], [48, 26], [47, 20], [39, 21], [29, 18], [24, 14], [34, 17], [44, 17]], { fill: 'h', over: 'H' })
    shape(cell, [[11, 20], [13, 30], [16, 24], [14, 20]], { fill: 'h', over: 'H' })
    shape(cell, [[25, 9], [35, 6], [43, 9], [46, 13], [38, 10], [29, 11]], { fill: 'L', over: 'H' })
    shape(cell, [[15, 13], [20, 8], [19, 13], [15, 18]], { fill: 'L', over: 'H' })
    line(cell, [[23, 13], [21, 8]], 'h')
    // Headphone band over the hair
    shape(cell, [[11, 32], [9, 22], [13, 12], [22, 5], [34, 3], [46, 6], [53, 13], [55, 22], [53, 32], [50, 32], [51, 22], [48, 15], [43, 10], [34, 7], [25, 9], [19, 14], [15, 21], [14, 32]], { fill: 'D', stroke: 'K', smooth: true })
    // Face
    line(cell, [[20, 26], [23, 24], [27, 25]], 'h')
    line(cell, [[37, 25], [41, 24], [44, 26]], 'h')
    put(cell, eye, 20, 29)
    put(cell, mirror(eye), 37, 29)
    put(cell, ['s.s.s', '.s.s.'], 21, 36)
    put(cell, ['s.s.s', '.s.s.'], 38, 36)
    put(cell, ['.s.', '.ss', 'sss'], 31, 35)
    put(cell, mouths[mouth], 28, 41)
    // Ear cups on top of everything
    for (const x of [12, 52]) {
      shape(cell, [[x - 5, 28], [x + 5, 28], [x + 6, 34], [x + 5, 41], [x - 5, 41], [x - 6, 34]], { fill: 'D', stroke: 'K', smooth: true })
      shape(cell, [[x - 2, 31], [x + 2, 31], [x + 3, 34], [x + 2, 38], [x - 2, 38], [x - 3, 34]], { fill: 'Y', stroke: 'K', smooth: true })
    }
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
    line(cell, [[17, 94], [31, 94]], 'M')
    line(cell, [[35, 94], [49, 94]], 'M')
    // Torso: hoodie
    shape(cell, [[25, 32], [18, 35], [20, 48], [19, 64], [46, 64], [44, 48], [46, 35], [39, 32]], { fill: 'U', stroke: 'K' })
    shape(cell, [[41, 36], [45, 36], [44, 48], [46, 64], [40, 64], [41, 48]], { fill: 'V', over: 'U' })
    shape(cell, [[24, 54], [41, 54], [44, 64], [21, 64]], { fill: 'V', stroke: 'K', over: 'UV' })
    shape(cell, [[25, 31], [21, 34], [23, 41], [32, 52], [32, 48], [27, 38]], { fill: 'V', stroke: 'K' })
    shape(cell, [[39, 31], [43, 34], [41, 41], [32, 52], [32, 48], [37, 38]], { fill: 'V', stroke: 'K' })
    shape(cell, [[28, 33], [36, 33], [35, 40], [32, 46], [29, 40]], { fill: 's', over: 'V' })
    line(cell, [[28, 42], [27, 53]], 'W')
    line(cell, [[36, 42], [37, 53]], 'W')
    put(cell, ['Y', 'Y'], 27, 53)
    put(cell, ['Y', 'Y'], 37, 53)
    // Left arm hangs relaxed
    shape(cell, [[46, 56], [51, 56], [52, 62], [50, 65], [47, 65], [45, 61]], { fill: 'S', stroke: 'K' })
    line(cell, [[48, 61], [48, 64]], 's')
    shape(cell, [[44, 34], [49, 37], [52, 48], [51, 58], [46, 58], [46, 48], [43, 41]], { fill: 'U', stroke: 'K' })
    shape(cell, [[49, 40], [51, 48], [50, 57], [48, 57], [49, 48]], { fill: 'V', over: 'U' })
    // Raised arm holds a Poké Ball out as a challenge
    shape(cell, [[20, 34], [15, 37], [8, 49], [11, 54], [17, 53], [22, 45]], { fill: 'U', stroke: 'K' })
    shape(cell, [[9, 49], [11, 53], [17, 52], [18, 49]], { fill: 'V', over: 'U' })
    shape(cell, [[10, 43], [8, 50], [15, 51], [18, 43]], { fill: 'U', stroke: 'K' })
    shape(cell, [[10, 37], [18, 37], [18, 43], [10, 43]], { fill: 'S', stroke: 'K' })
    put(cell, strip(`
      ..KKKKK..
      .KRRRRRK.
      KRRLRRRRK
      KKKKKKKKK
      KWWKWKWWK
      KWWWKWWWK
      .KWWWWWK.
      ..KKKKK..`), 10, 29)
    // Head
    shape(cell, [[28, 27], [36, 27], [36, 32], [32, 35], [28, 32]], { fill: 's', stroke: 'K' })
    // Ponytail behind the head
    shape(cell, [[43, 6], [50, 4], [56, 10], [58, 20], [55, 31], [52, 30], [53, 21], [50, 14], [45, 14]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[55, 14], [56, 20], [54, 28], [53, 28], [54, 20]], { fill: 'h', over: 'H' })
    put(cell, ['.KKK.', 'KYYYK', 'KYYYK', '.KKK.'], 43, 6)
    put(cell, ['.KK', 'KsS', 'KsS', 'KsS', '.KK'], 18, 18)
    put(cell, ['KK.', 'SsK', 'SsK', 'SsK', 'KK.'], 44, 18)
    shape(cell, [[21, 12], [21, 22], [24, 28], [29, 31], [35, 31], [40, 28], [43, 22], [43, 12], [32, 7]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 14], [43, 22], [40, 28], [35, 31], [32, 31], [38, 27], [41, 21], [41, 14]], { fill: 's', over: 'S' })
    shape(cell, [[20, 20], [18, 13], [20, 6], [27, 3], [36, 3], [43, 5], [46, 12], [45, 20], [42, 17], [41, 13], [35, 14], [29, 12], [26, 9], [24, 13], [21, 16]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[44, 7], [46, 13], [44, 19], [42, 16], [41, 12], [35, 13], [28, 10], [37, 11]], { fill: 'h', over: 'H' })
    shape(cell, [[28, 5], [35, 3], [40, 6], [34, 6]], { fill: 'L', over: 'H' })
    // Headphones
    shape(cell, [[17, 17], [16, 10], [20, 4], [28, 1], [36, 1], [44, 4], [48, 10], [47, 17], [45, 17], [44, 11], [41, 7], [36, 5], [28, 5], [23, 8], [20, 11], [19, 17]], { fill: 'D', stroke: 'K', smooth: true })
    for (const x of [17, 47]) {
      shape(cell, [[x - 3, 15], [x + 3, 15], [x + 4, 20], [x + 3, 26], [x - 3, 26], [x - 4, 20]], { fill: 'D', stroke: 'K', smooth: true })
      shape(cell, [[x - 1, 18], [x + 1, 18], [x + 2, 20], [x + 1, 23], [x - 1, 23], [x - 2, 20]], { fill: 'Y', stroke: 'K' })
    }
    // Face
    line(cell, [[24, 15], [30, 14]], 'h')
    line(cell, [[34, 14], [40, 15]], 'h')
    put(cell, eye, 23, 16)
    put(cell, mirror(eye), 34, 16)
    put(cell, ['s.s.s', '.s.s.'], 24, 22)
    put(cell, ['s.s.s', '.s.s.'], 35, 22)
    put(cell, ['s', 's'], 32, 22)
    put(cell, ['.....h', 'hhhhhh'], 29, 25)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
