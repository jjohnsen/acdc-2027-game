// Marius B: heavy build, short ginger hair, blue eyes, rosy cheeks, broad smile,
// open burgundy shirt with rolled-up sleeves, navy trousers and brown shoes.
export default ({ strip, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [40, 28, 40], // outline and pupils
    O: [232, 152, 88], // hair highlight
    C: [192, 108, 56], // hair
    c: [136, 72, 44], // hair shadow and brows
    S: [252, 212, 180], // skin
    s: [228, 156, 124], // skin shadow
    P: [248, 192, 164], // rosy cheeks
    W: [248, 248, 248], // eyes and smile
    B: [56, 136, 224], // blue eyes
    M: [136, 52, 56], // mouth
    U: [184, 92, 116], // collar and cuffs
    V: [144, 60, 88], // shirt
    v: [104, 40, 68], // shirt shadow
    Z: [224, 200, 208], // buttons and laptop edge
    J: [72, 88, 136], // trousers
    j: [52, 60, 100], // trousers shadow
    D: [152, 96, 56], // shoes
    d: [104, 64, 44], // far shoe and soles
    // Only in the portrait and figure
    R: [216, 104, 104], // tongue
    G: [160, 168, 184] // laptop
  }

  // Short hair with a slightly tousled top
  const hairTop = strip(`
    .....KKKKK.KKKKK....
    ...KKOOCOOKOOCOKK...
    ..KOOCOOCOOCOOCOCK..
    .KCOCCOCCOCCOCCOCCK.
    .KCCcCCCcCCCCcCCCCK.`)

  // Head facing down
  const headFront = [...hairTop, ...strip(`
    .KCcccCcccccCcccCcK.
    .KcCssssssssssssCcK.
    .KcSSSSSSSSSSSSSScK.
    .KcSSSSSSSSSSSSSScK.
    KKKSScccSSSScccSSKKK
    KSKSSWKKSSSSKKWSSKSK
    KSKSSWKBSSSSBKWSSKSK
    .KKSSWBBSssSBBWSSKK.
    ..KPPSSSSssSSSSPPK..
    ..KSSSMWWWWWWMSSSK..
    ..KsSSSMMMMMMSSSsK..
    ..KssSSSSSSSSSSssK..
    ...KKssssssssssKK...`)]

  // Head facing up
  const headBack = [...mirror(hairTop), ...strip(`
    .KCOCCCCOCCCCOCCCCK.
    .KCCCCcCCCCcCCCCCCK.
    .KCcCCCCcCCCCcCCcCK.
    .KcCCcCCCCCcCCCcCcK.
    KKKcCCCcCCcCCCcCcKKK
    KSKccCcCCcCCcCcccKSK
    KSKcccccCcCccCcccKSK
    .KKccccccccccccccKK.
    ..KsccccccccccccsK..
    ..KSsccccccccccsSK..
    ..KSSssssssssssSSK..
    ..KSSSSSSSSSSSSSSK..
    ...KKssssssssssKK...`)]

  // Head facing left. The right view is mirrored.
  const headSide = strip(`
    ....KKK.KKKKK.......
    ..KKOOCKOCOOOKK.....
    .KOOCOOCOOCOOCOK....
    .KCOCCOCCOCCOCCCK...
    .KCCcCCCcCCCcCCCCK..
    ..KccccCccCcccCCCK..
    ..KsssssscCCcCCCcK..
    ..KSSSSSSscCcCcCcK..
    ..KSSSSSSSsccccccK..
    ..KSccSSSSSccccccK..
    ..KSKKWSSSsSsccccK..
    ..KSBKWSSSSsSccccK..
    .KSSBBWSSSSsScccsK..
    .KsSPPPSSSsSsSSssK..
    ..KWWWMSSSSSSSSssK..
    ..KMMMSSSSSSSSsssK..
    ..KsSSSSSSSSssssK...
    ...KKKsssssssssK....`)

  // Open collar over a broad, round torso
  const bodyFront = strip(`
    ....KUKssssssKUK....
    ..KKVUUKssssKUUVKK..
    .KVVVVUUKssKUUVVVVK.
    .KVVVVVVUKKUVVVVVVK.
    .KVVVVVVVvZVVVVVVVK.
    .KVVvVVVVvVVVVVvVVK.
    .KVvVVVVVvZVVVVVvVK.
    .KvVVVVVVvVVVVVVVvK.
    .KvvvvvvvvvvvvvvvvK.`)
  const bodyBack = strip(`
    ....KUUUUUUUUUUK....
    ..KKVVvvvvvvvvVVKK..
    .KVVVVVVVVVVVVVVVVK.
    .KVVvvvvvvvvvvvvVVK.
    .KVVVVVVVvvVVVVVVVK.
    .KVVVVVVVvvVVVVVVVK.
    .KvVVVVVVvvVVVVVVvK.
    .KvVVVVVVVVVVVVVVvK.
    .KvvvvvvvvvvvvvvvvK.`)
  const bodySide = strip(`
    ....KUUssUUUUUK.....
    ....KVUUVVVVVVVK....
    ...KVVVVVVVVVVVK....
    ..KVVVVVVVVVVVVK....
    ..KVVVVVVVVVVVvK....
    ..KVVVVVVVVVVVvK....
    ..KvVVVVVVVVVVvK....
    ..KvvVVVVVVVVvvK....
    ...KvvvvvvvvvvvK....`)

  const legsIdle = strip(`
    ..KJJJJJJKKJJJJJJK..
    ..KJJJJJK..KJJJJJK..
    ..KDDDDDK..KDDDDDK..
    ..KKKKKKK..KKKKKKK..`)
  // Left side of the cell steps forward. Mirror it for the other step.
  const legsStep = strip(`
    ..KJJJJJJKKjjjjjjK..
    ..KJJJJJJKKdddddK...
    ..KDDDDDK..KKKKK....
    ..KKKKKKK...........`)
  const legsSideIdle = strip(`
    ....KJJJJJJJJJK.....
    ....KJJJJJJJJK......
    ...KDDDDDDDDK.......
    ...KKKKKKKKKK.......`)
  // Near leg forward, then far leg forward
  const legsSideNear = strip(`
    ...KJJJJJJKjjjjK....
    ..KJJJJJK..KjjjjK...
    .KDDDDDK...KddddK...
    .KKKKKKK....KKKK....`)
  const legsSideFar = strip(`
    ...KjjjjjjKJJJJK....
    ..KjjjjjK..KJJJJK...
    .KdddddK...KDDDDK...
    .KKKKKKK....KKKK....`)

  const armIdle = ['KVVK', 'KVVK', 'KVVK', 'KUUK', 'KSSK', 'KSSK', '.KK.']
  const armForward = ['KVVK', 'KVVK', 'KVVK', 'KUUK', 'KSSK', 'KSSK', 'KSSK', '.KK.']
  const armBack = ['KvvK', 'KvvK', 'KUUK', 'KssK', '.KK.']
  const sideArmIdle = ['.KKK.', 'KVVVK', 'KVVVK', 'KvvvK', 'KUUUK', 'KSSSK', 'KSSSK', '.KKK.']
  const sideArmBack = ['.KKKK..', 'KVVVVK.', 'KVVVVVK', '.KvvUUK', '..KKSSK', '...KSSK', '....KK.']

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down', idle = pose === 'idle'
    // The same art works from behind, where the foot higher up is the one in front.
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    // The arm opposite the leading foot swings forward.
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 4, 20)
    put(cell, arm('right'), 24, 20)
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
    else if (near) put(cell, sideArmBack, 14, 20)
    else put(cell, mirror(sideArmBack), 10, 20)
    put(cell, headSide, 6, idle ? 1 : 2)
    return view === 'left' ? cell : cell.map(row => row.reverse())
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      s..............s
      MM............MM
      .sMMM......MMMs.
      ....MMMMMMMM....
      .....ssssss.....`),
    half: strip(`
      sMMMMMMMMMMMMMMs
      .MWWWWWWWWWWWWM.
      ..MWWWWWWWWWWM..
      ...MMMMMMMMMM...
      .....ssssss.....`),
    open: strip(`
      sMMMMMMMMMMMMMMs
      .MWWWWWWWWWWWWM.
      .MWWWWWWWWWWWWM.
      ..MMMMMMMMMMMM..
      ...MMRRRRRRMM...
      ....MMMMMMMM....
      .....ssssss.....`)
  }
  const eye = strip(`
    .KKKKKK.
    KWWBBBWK
    .WWBKBW.
    .WWBKBW.
    .sWBBBs.
    ..ssss..`)

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Broad shoulders
    shape(cell, [[20, 46], [10, 50], [3, 54], [0, 59], [0, 65], [63, 65], [63, 59], [60, 54], [53, 50], [44, 46]], { fill: 'V', stroke: 'K' })
    shape(cell, [[4, 57], [0, 62], [0, 65], [9, 65], [7, 60]], { fill: 'v', over: 'V' })
    shape(cell, [[60, 57], [64, 62], [64, 65], [54, 65], [56, 60]], { fill: 'v', over: 'V' })
    // Thick neck and open collar
    shape(cell, [[19, 42], [45, 42], [45, 52], [33, 65], [31, 65], [19, 52]], { fill: 's' })
    shape(cell, [[25, 55], [39, 55], [33, 64], [31, 64]], { fill: 'S', over: 's' })
    for (const flip of [false, true]) {
      const side = points => flip ? points.map(([x, y]) => [64 - x, y]) : points
      shape(cell, side([[17, 42], [12, 48], [13, 56], [19, 62], [23, 58], [31, 65], [32, 63], [22, 52]]), { fill: 'U', stroke: 'K' })
      line(cell, side([[14, 50], [15, 55], [19, 59]]), 'V')
    }
    // Ears
    for (const x of [10, 54]) {
      shape(cell, [[x - 3, 26], [x, 24], [x + 3, 26], [x + 3, 33], [x + 1, 37], [x - 1, 37], [x - 3, 32]], { fill: 'S', stroke: 'K' })
      line(cell, [[x, 28], [x, 33]], 's')
    }
    // Wide face with full cheeks
    const face = [[13, 14], [12, 30], [13, 40], [18, 48], [26, 52], [38, 52], [46, 48], [51, 40], [52, 30], [51, 14], [32, 8]]
    shape(cell, face, { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[52, 18], [53, 30], [52, 41], [46, 49], [38, 53], [43, 47], [48, 39], [49, 18]], { fill: 's', over: 'S' })
    shape(cell, [[13, 12], [51, 12], [50, 18], [42, 16], [32, 15], [22, 16], [14, 19]], { fill: 's', over: 'S' })
    shape(cell, [[15, 33], [20, 32], [23, 35], [21, 38], [16, 38]], { fill: 'P', over: 'S', smooth: true })
    shape(cell, [[49, 33], [44, 32], [41, 35], [43, 38], [48, 38]], { fill: 'P', over: 'S', smooth: true })
    // Soft fold under the chin
    line(cell, [[25, 49], [28, 50], [36, 50], [39, 49]], 's')
    // Short sides
    shape(cell, [[13, 10], [11, 17], [11, 25], [14, 26], [15, 20], [18, 14]], { fill: 'c', stroke: 'K' })
    shape(cell, [[51, 10], [53, 17], [53, 25], [50, 26], [49, 20], [46, 14]], { fill: 'c', stroke: 'K' })
    // Tousled top
    shape(cell, [[11, 18], [11, 12], [14, 7], [18, 5], [20, 3], [24, 3], [27, 1], [31, 2], [35, 1], [39, 3], [43, 3], [46, 6], [50, 8], [53, 13], [53, 18], [49, 17], [46, 14], [40, 13], [36, 14], [31, 12], [26, 14], [21, 13], [17, 15], [15, 18]], { fill: 'C', stroke: 'K' })
    shape(cell, [[12, 13], [20, 10], [27, 11], [34, 9], [42, 10], [52, 14], [53, 18], [49, 17], [46, 14], [40, 13], [36, 14], [31, 12], [26, 14], [21, 13], [17, 15], [15, 18], [11, 18]], { fill: 'c', over: 'C' })
    for (const points of [[[15, 10], [18, 7], [21, 6]], [[20, 9], [23, 6], [26, 4]], [[26, 9], [28, 5], [31, 4]], [[32, 8], [34, 5], [37, 4]], [[38, 8], [40, 6], [43, 5]], [[44, 9], [47, 9]]]) {
      line(cell, points, 'O')
      line(cell, points.map(([x, y]) => [x + 1, y]), 'O')
    }
    for (const points of [[[18, 12], [20, 10]], [[28, 12], [30, 9]], [[38, 12], [39, 10]], [[46, 13], [47, 12]]]) line(cell, points, 'C')
    // Swap the black hairline for hair shadow so the hair doesn't look like a cap
    for (let y = 11; y <= 26; y++) for (let x = y < 19 ? 12 : 14; x <= (y < 19 ? 52 : 50); x++) if (cell[y][x] === 'K') cell[y][x] = 'c'
    line(cell, [[28, 52], [36, 52]], 'K')
    line(cell, [[28, 53], [36, 53]], 's')
    // Brows, eyes and nose
    line(cell, [[18, 23], [21, 22], [27, 22]], 'c')
    line(cell, [[37, 22], [43, 22], [46, 23]], 'c')
    put(cell, eye, 19, 26)
    put(cell, mirror(eye), 37, 26)
    put(cell, strip(`
      ....s...
      ....ss..
      ....ss..
      .P..SPs.
      sPPPPPss
      .ss..ss.`), 28, 30)
    put(cell, mouths[mouth], 24, 39)
    return cell
  }

  // Full figure for trainer cards and battles, 64 x 96. Thumbs up, laptop under the arm.
  function figure() {
    const cell = grid(64, 96)
    // Trousers and shoes
    shape(cell, [[17, 62], [33, 62], [31, 90], [18, 90]], { fill: 'J', stroke: 'K' })
    shape(cell, [[32, 62], [48, 62], [47, 90], [34, 90]], { fill: 'J', stroke: 'K' })
    shape(cell, [[29, 66], [33, 66], [31, 90], [28, 90]], { fill: 'j', over: 'J' })
    shape(cell, [[45, 62], [48, 62], [47, 90], [44, 90]], { fill: 'j', over: 'J' })
    shape(cell, [[18, 88], [31, 88], [31, 95], [13, 95], [13, 92]], { fill: 'D', stroke: 'K' })
    shape(cell, [[34, 88], [47, 88], [52, 92], [52, 95], [34, 95]], { fill: 'D', stroke: 'K' })
    line(cell, [[14, 94], [30, 94]], 'd')
    line(cell, [[35, 94], [51, 94]], 'd')
    // Broad shirt, rounded over the stomach
    shape(cell, [[24, 33], [16, 36], [15, 46], [13, 55], [14, 63], [17, 67], [48, 67], [51, 63], [52, 55], [50, 46], [49, 36], [41, 33]], { fill: 'V', stroke: 'K' })
    shape(cell, [[46, 38], [50, 40], [52, 55], [51, 63], [48, 67], [44, 67], [48, 58]], { fill: 'v', over: 'V' })
    shape(cell, [[13, 60], [20, 64], [32, 65], [46, 64], [52, 60], [48, 67], [17, 67]], { fill: 'v', over: 'V' })
    line(cell, [[32, 45], [32, 66]], 'v')
    for (const y of [48, 54, 60]) put(cell, ['Z'], 33, y)
    // Neck and open collar
    shape(cell, [[26, 29], [39, 29], [39, 36], [33, 44], [32, 44], [26, 36]], { fill: 's' })
    shape(cell, [[24, 31], [21, 35], [24, 42], [27, 39], [32, 45], [32, 42], [27, 35]], { fill: 'U', stroke: 'K' })
    shape(cell, [[41, 31], [44, 35], [41, 42], [38, 39], [33, 45], [33, 42], [38, 35]], { fill: 'U', stroke: 'K' })
    // Laptop under the left arm
    shape(cell, [[42, 49], [61, 49], [61, 62], [42, 62]], { fill: 'G', stroke: 'K' })
    line(cell, [[43, 50], [60, 50]], 'Z')
    // Left arm in front of it
    shape(cell, [[47, 36], [53, 39], [57, 47], [57, 53], [49, 54], [47, 47]], { fill: 'V', stroke: 'K' })
    shape(cell, [[53, 41], [57, 47], [57, 53], [53, 53]], { fill: 'v', over: 'V' })
    shape(cell, [[49, 52], [57, 51], [57, 54], [49, 55]], { fill: 'U', stroke: 'K' })
    shape(cell, [[50, 55], [57, 54], [56, 62], [54, 66], [49, 66], [48, 62]], { fill: 'S', stroke: 'K' })
    line(cell, [[51, 63], [51, 65]], 's')
    line(cell, [[53, 63], [53, 65]], 's')
    // Right arm bent, thumb up
    shape(cell, [[19, 36], [13, 38], [6, 48], [6, 54], [11, 57], [17, 54], [20, 47]], { fill: 'V', stroke: 'K' })
    shape(cell, [[6, 51], [7, 55], [11, 57], [17, 54], [19, 49], [12, 52]], { fill: 'v', over: 'V' })
    shape(cell, [[6, 41], [14, 41], [14, 49], [6, 49]], { fill: 'S', stroke: 'K' })
    shape(cell, [[5, 47], [15, 47], [15, 50], [5, 50]], { fill: 'U', stroke: 'K' })
    put(cell, strip(`
      ...KK......
      ..KSSK.....
      ..KSSK.....
      ..KSSKKKK..
      .KSSSSSSSK.
      .KSSSsssSK.
      .KSSSSSSSK.
      .KSSSsssSK.
      .KSSSSSSSK.
      ..KSSSSSK..`), 4, 33)
    // Head
    put(cell, ['.KK', 'KSS', 'KsS', 'KSS', '.KK'], 18, 17)
    put(cell, ['KK.', 'SSK', 'SsK', 'SSK', 'KK.'], 45, 17)
    shape(cell, [[21, 9], [20, 20], [22, 28], [28, 33], [37, 33], [43, 28], [45, 20], [44, 9], [32, 6]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[45, 11], [46, 20], [43, 29], [38, 33], [41, 27], [43, 20], [43, 11]], { fill: 's', over: 'S' })
    shape(cell, [[21, 9], [44, 9], [44, 12], [32, 11], [22, 12]], { fill: 's', over: 'S' })
    line(cell, [[29, 31], [36, 31]], 's')
    // Hair
    shape(cell, [[21, 7], [20, 11], [20, 16], [22, 16], [23, 10]], { fill: 'c', stroke: 'K' })
    shape(cell, [[44, 7], [45, 11], [45, 16], [43, 16], [42, 10]], { fill: 'c', stroke: 'K' })
    shape(cell, [[20, 11], [20, 7], [23, 3], [26, 3], [29, 1], [32, 2], [36, 1], [39, 3], [42, 3], [45, 7], [45, 11], [42, 10], [38, 9], [34, 10], [30, 8], [26, 10], [23, 10]], { fill: 'C', stroke: 'K' })
    shape(cell, [[20, 8], [27, 7], [33, 7], [39, 7], [45, 9], [45, 12], [42, 10], [38, 9], [34, 10], [30, 8], [26, 10], [23, 10], [20, 12]], { fill: 'c', over: 'C' })
    for (const [x, y] of [[24, 6], [28, 5], [33, 5], [38, 5]]) line(cell, [[x, y], [x + 2, y - 2], [x + 3, y - 2]], 'O')
    for (let y = 8; y <= 16; y++) for (let x = 22; x <= 43; x++) if (cell[y][x] === 'K') cell[y][x] = 'c'
    // Face
    line(cell, [[25, 14], [29, 14]], 'c')
    line(cell, [[36, 14], [40, 14]], 'c')
    const smallEye = ['KKKKK', 'WBBBW', 'WBKBW', 'WBBBW']
    put(cell, smallEye, 25, 16)
    put(cell, smallEye, 36, 16)
    put(cell, ['PPP', 'PPP'], 23, 22)
    put(cell, ['PPP', 'PPP'], 40, 22)
    put(cell, ['.s.', 'sss'], 32, 21)
    put(cell, ['MMMMMMMMMM', '.MWWWWWWM.', '..MMMMMM..'], 28, 25)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
