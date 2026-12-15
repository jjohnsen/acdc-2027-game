// Scott Durow: tall green quiff fading to blue at the sides, black glasses,
// sandy beard with a grey chin, navy zip hoodie, jeans and white sneakers.
export default ({ strip, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [32, 32, 48], // outline and eyes
    L: [184, 224, 64], // hair highlight
    G: [64, 176, 72], // hair
    g: [24, 120, 88], // hair shadow
    T: [48, 104, 168], // blue sides
    S: [248, 208, 168], // skin
    s: [224, 152, 112], // skin shadow
    W: [248, 248, 248], // lenses, smile and sneakers
    P: [104, 104, 128], // lower glasses rim
    B: [200, 144, 88], // beard
    b: [224, 216, 200], // grey chin
    N: [56, 72, 120], // hoodie
    n: [40, 48, 88], // hoodie shadow
    H: [88, 112, 168], // hood highlight
    Z: [192, 200, 216], // zip, drawstrings and soles
    J: [104, 128, 160], // jeans
    j: [72, 88, 120], // far leg
    // Only in the portrait and figure
    D: [160, 104, 64], // beard shadow and brows
    M: [120, 48, 56], // open mouth
    R: [216, 104, 104], // tongue
    t: [40, 72, 128], // shadow in the blue sides
    O: [240, 152, 48] // score paddle
  }

  // The quiff peaks on the character's right and sweeps to the left.
  const quiff = strip(`
    ....KKKKKK.KK.......
    ...KLLLLLLKLLKKK....
    ..KLLLLLLLLLLLLLKK..
    .KLLGLLLGGLLLLGGLLK.
    .KLGGGGGGGGLGGGGGLK.
    .KGGgGGGGgGGGGgGGLK.`)

  // Head facing down
  const headFront = [...quiff, ...strip(`
    .KGggGgggGGgggGGGLK.
    .KTgssggsssggsssgTK.
    .KTSSSSSSSSSSSSSSTK.
    KKKKKKKKSSSSKKKKKKKK
    KSKWWWWKKKKKKWWWWKSK
    KSPWKKWPSSSSPWKKWPSK
    .KPWKKWPSSSSPWKKWPK.
    ..KPPPPSSssSSPPPPK..
    ..KBSSBBBBBBBBSSBK..
    ..KBBBBWWWWWWBBBBK..
    ...KBBbbssssbbBBK...
    ....KKbbbbbbbbKK....`)]

  // Head facing up
  const headBack = [...mirror(quiff), ...strip(`
    .KLGGGGLGGGGLGGGGGK.
    .KGGGgGGGGgGGGGgGGK.
    .KGGggGGGGgGGGggGGK.
    KKTGggGGgGGgGGggGTKK
    KSTTgggGgGGgGgggTTSK
    KSTTTggggGggggggTTSK
    .KTTTTggggggggTTTTK.
    ..KTTTTTggggTTTTTK..
    ..KsTTTTTTTTTTTTsK..
    ..KSsTTTTTTTTTTsSK..
    ...KSSssssssssSSK...
    ....KKSSSSSSSSKK....`)]

  // Head facing left. The right view is mirrored.
  const headSide = strip(`
    ...KKKKKKK..........
    ..KLLLLLLLKKK.......
    .KLLLLLLLLLLLKKK....
    .KLGGLLLGGGLLLLLK...
    .KGGGGGGGGGGGGGLLK..
    ..KGgGGGgGGGGgGGGK..
    ..KsggGggGgggGGggK..
    ..KSSsggggTTggGggK..
    ..KSSSSSsTTTTggggK..
    ..KKKKKKSTTTTTggTK..
    ..KWWWWKKKsSSsTTTK..
    ..KWKKWPSsSssSTTTK..
    ..KWKKWPSsSssSTTK...
    ..KPPPPSSBsSSsTTK...
    ..KBBBBSSBBssssK....
    ..KWWWBBBBBSSsK.....
    ...KbbbbBBBssK......
    ....KKKKKKssK.......`)

  // Hood around the neck, drawstrings and zip
  const bodyFront = strip(`
    ....KHHHssssHHHK....
    ...KNnHHHssHHHnNK...
    ...KNNnZHHHHZnNNK...
    ....KNNZNZnNZNNK....
    ....KNNZNZnNZNNK....
    ....KNNNNZnNNNNK....
    ....KNnnNZnNnnNK....
    ....KNnNNZnNNnNK....
    ....KnnnnnnnnnnK....`)
  const bodyBack = strip(`
    ....KHHHHHHHHHHK....
    ...KNHHNNNNNNHHNK...
    ...KNnHHNNNNHHnNK...
    ....KNnHHHHHHnNK....
    ....KNNnnnnnnNNK....
    ....KNNNNNNNNNNK....
    ....KNNNNNNNNNNK....
    ....KnNNNNNNNNnK....
    ....KnnnnnnnnnnK....`)
  const bodySide = strip(`
    .....KHHHHHHHHK.....
    .....KZNnHHHHHK.....
    .....KZNNnnHHnK.....
    .....KZNNNNNNnK.....
    .....KZNNNNNNK......
    .....KZNNNNNNK......
    .....KZnnNNNNK......
    .....KZnNNNNnK......
    .....KnnnnnnnK......`)

  const legsIdle = strip(`
    ....KJJJJKKJJJJK....
    ....KJJJK..KJJJK....
    ....KWWWK..KWWWK....
    ....KKKKK..KKKKK....`)
  // Left side of the cell steps forward. Mirror it for the other step.
  const legsStep = strip(`
    ....KJJJJKKjjjjK....
    ....KJJJJKKZZZK.....
    ....KWWWK..KKK......
    ....KKKKK...........`)
  const legsSideIdle = strip(`
    ......KJJJJJJK......
    ......KJJJJJJK......
    .....KWWWWWZK.......
    .....KKKKKKKK.......`)
  // Near leg forward, then far leg forward
  const legsSideNear = strip(`
    .....KJJJJKjjjK.....
    ....KJJJJK.KjjjK....
    ...KWWWZK...KZZZK...
    ...KKKKKK....KKK....`)
  const legsSideFar = strip(`
    .....KjjjjKJJJK.....
    ....KjjjjK.KJJJK....
    ...KZZZZK...KWWWK...
    ...KKKKKK....KKK....`)

  const armIdle = ['KNNK', 'KNNK', 'KNNK', 'KnnK', 'KSSK', 'KSSK', '.KK.']
  const armForward = ['KNNK', 'KNNK', 'KNNK', 'KNNK', 'KnnK', 'KSSK', 'KSSK', '.KK.']
  const armBack = ['KnnK', 'KnnK', 'KnnK', 'KSSK', '.KK.']
  const sideArmIdle = ['.KK.', 'KNNK', 'KNNK', 'KNNK', 'KnnK', 'KSSK', 'KSSK', '.KK.']
  const sideArmBack = ['.KKK..', 'KNNNK.', 'KNNNNK', '.KNNnK', '..KSSK', '..KSSK', '...KK.']

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down', idle = pose === 'idle'
    // The same art works from behind, where the foot higher up is the one in front.
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    // The arm opposite the leading foot swings forward.
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 7, 20)
    put(cell, arm('right'), 21, 20)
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

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      D............D
      DM..........MD
      .DMMMMMMMMMMD.
      ...ssssssss...`),
    half: strip(`
      DMMMMMMMMMMMMD
      DWWWWWWWWWWWWD
      .MWWWWWWWWWWM.
      ..ssssssssss..`),
    open: strip(`
      DMMMMMMMMMMMMD
      DWWWWWWWWWWWWD
      .MWWWWWWWWWWM.
      .MMMMMMMMMMMM.
      ..MMRRRRRRMM..
      ...ssssssss...`)
  }
  const eye = strip(`
    .KKKKK.
    KWWKKWK
    .WWKKW.
    .WWKKW.
    ..ssss.`)
  const lens = strip(`
    KKKKKKKKKKKKKK
    KK..........KK
    K............K
    K............K
    K............K
    K............K
    K............K
    KP..........PK
    .PPPPPPPPPPPP.`)

  // Swap the black hairline for hair colors, so the quiff doesn't look like a cap.
  function softenHairline(cell, [left, right], [top, middle, bottom]) {
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      if (cell[y][x] === 'K') cell[y][x] = y <= middle ? 'g' : 't'
    }
  }

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Hood behind the neck, shoulders and open zip
    shape(cell, [[20, 47], [11, 52], [4, 56], [1, 64], [63, 64], [60, 56], [53, 52], [44, 47]], { fill: 'N', stroke: 'K' })
    shape(cell, [[6, 56], [2, 64], [13, 64], [10, 58]], { fill: 'n', over: 'N' })
    shape(cell, [[58, 56], [62, 64], [51, 64], [54, 58]], { fill: 'n', over: 'N' })
    shape(cell, [[23, 44], [41, 44], [41, 54], [33, 64], [31, 64], [23, 54]], { fill: 's' })
    shape(cell, [[29, 55], [36, 55], [33, 64], [31, 64]], { fill: 'S', over: 's' })
    for (const flip of [false, true]) {
      const side = points => flip ? points.map(([x, y]) => [64 - x, y]) : points
      shape(cell, side([[20, 43], [14, 49], [15, 55], [23, 64], [32, 64], [25, 55], [22, 48]]), { fill: 'H', stroke: 'K' })
      shape(cell, side([[16, 51], [17, 55], [25, 64], [30, 64], [21, 55]]), { fill: 'N', over: 'H' })
      line(cell, side([[23, 49], [26, 55], [31, 62]]), 'n')
      line(cell, side([[20, 59], [20, 64]]), 'Z')
    }
    line(cell, [[32, 61], [32, 64]], 'Z')
    // Ears and long face
    for (const x of [13, 51]) {
      shape(cell, [[x - 3, 28], [x, 26], [x + 3, 28], [x + 3, 34], [x + 1, 38], [x - 1, 38], [x - 3, 34]], { fill: 'S', stroke: 'K' })
      line(cell, [[x, 30], [x, 35]], 's')
    }
    const face = [[15, 15], [15, 33], [17, 42], [23, 50], [29, 53], [35, 53], [41, 50], [47, 42], [49, 33], [49, 15], [32, 9]]
    shape(cell, face, { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 18], [49, 33], [47, 42], [43, 47], [45, 36], [46, 18]], { fill: 's', over: 'S' })
    shape(cell, [[15, 14], [49, 14], [49, 19], [40, 17], [30, 18], [22, 17], [16, 22]], { fill: 's', over: 'S' })
    // Beard along the jaw, moustache and grey chin
    shape(cell, [[15, 34], [17, 43], [23, 51], [29, 54], [35, 54], [41, 51], [47, 43], [49, 34], [46, 37], [43, 41], [39, 39], [33, 38], [31, 38], [25, 39], [21, 41], [18, 37]], { fill: 'B', over: 'Ss' })
    shape(cell, [[48, 37], [47, 43], [41, 51], [37, 53], [42, 46], [45, 39]], { fill: 'D', over: 'B' })
    shape(cell, [[22, 46], [26, 47], [38, 47], [42, 46], [40, 51], [35, 54], [29, 54], [24, 51]], { fill: 'b', over: 'BD' })
    for (const [x, y] of [[25, 47], [29, 49], [35, 50], [39, 48], [32, 51]]) line(cell, [[x, y], [x, y + 1]], 'B')
    // Blue sides
    shape(cell, [[14, 13], [12, 20], [13, 29], [15, 29], [17, 22], [19, 15]], { fill: 'T', stroke: 'K' })
    shape(cell, [[50, 13], [52, 20], [51, 29], [49, 29], [47, 22], [45, 15]], { fill: 'T', stroke: 'K' })
    line(cell, [[14, 22], [14, 27]], 't')
    line(cell, [[50, 22], [50, 27]], 't')
    // Quiff: peaks on the viewer's left and sweeps to the right
    shape(cell, [[12, 20], [11, 13], [15, 7], [17, 3], [24, 1], [33, 2], [42, 4], [49, 8], [53, 14], [52, 21], [48, 19], [44, 15], [37, 14], [31, 16], [25, 14], [20, 16], [16, 20]], { fill: 'G', stroke: 'K', smooth: true })
    shape(cell, [[12, 14], [15, 13], [22, 11], [30, 13], [38, 10], [46, 13], [52, 20], [48, 19], [44, 15], [37, 14], [31, 16], [25, 14], [20, 16], [15, 20], [12, 20]], { fill: 'g', over: 'G' })
    shape(cell, [[18, 5], [24, 2], [33, 3], [29, 5], [23, 6], [17, 10]], { fill: 'L', over: 'G' })
    shape(cell, [[33, 5], [41, 5], [48, 9], [51, 14], [45, 10], [39, 8], [32, 8]], { fill: 'L', over: 'Gg' })
    line(cell, [[21, 13], [23, 9], [28, 6]], 'L')
    line(cell, [[29, 14], [31, 10], [35, 8]], 'g')
    line(cell, [[16, 16], [18, 11], [21, 8]], 'g')
    line(cell, [[38, 13], [42, 11]], 'G')
    softenHairline(cell, [14, 50], [13, 19, 26])
    // Brows, eyes, glasses and nose
    line(cell, [[19, 25], [23, 24], [28, 25]], 'D')
    line(cell, [[36, 25], [41, 24], [45, 25]], 'D')
    put(cell, eye, 20, 29)
    put(cell, mirror(eye), 37, 29)
    put(cell, lens, 17, 27)
    put(cell, lens, 33, 27)
    line(cell, [[30, 28], [33, 28]], 'K')
    line(cell, [[14, 28], [17, 28]], 'K')
    line(cell, [[46, 28], [50, 28]], 'K')
    put(cell, ['..s.', '..s.', '.Sss', 'ssss'], 30, 34)
    put(cell, mouths[mouth], 25, 41)
    return cell
  }

  // Full figure for trainer cards and battles, 64 x 96. He holds up a score paddle.
  function figure() {
    const cell = grid(64, 96)
    // Jeans and sneakers
    shape(cell, [[23, 60], [34, 60], [32, 90], [22, 90]], { fill: 'J', stroke: 'K' })
    shape(cell, [[33, 60], [44, 60], [45, 90], [35, 90]], { fill: 'J', stroke: 'K' })
    shape(cell, [[30, 64], [34, 64], [32, 90], [29, 90]], { fill: 'j', over: 'J' })
    shape(cell, [[42, 62], [44, 62], [45, 90], [42, 90]], { fill: 'j', over: 'J' })
    shape(cell, [[22, 88], [32, 88], [32, 95], [17, 95], [17, 92]], { fill: 'W', stroke: 'K' })
    shape(cell, [[35, 88], [45, 88], [50, 92], [50, 95], [35, 95]], { fill: 'W', stroke: 'K' })
    line(cell, [[18, 94], [31, 94]], 'Z')
    line(cell, [[36, 94], [49, 94]], 'Z')
    // Hoodie with zip and pockets
    shape(cell, [[25, 34], [19, 37], [21, 48], [21, 65], [46, 65], [45, 48], [47, 37], [40, 34]], { fill: 'N', stroke: 'K' })
    shape(cell, [[42, 38], [46, 38], [45, 48], [46, 65], [42, 65]], { fill: 'n', over: 'N' })
    shape(cell, [[21, 62], [46, 62], [46, 65], [21, 65]], { fill: 'n', over: 'N' })
    line(cell, [[25, 59], [28, 52]], 'n')
    // Neck and hood
    shape(cell, [[28, 28], [37, 28], [37, 37], [33, 43], [32, 43], [28, 37]], { fill: 's' })
    shape(cell, [[26, 31], [22, 35], [24, 40], [32, 46], [32, 42], [28, 36]], { fill: 'H', stroke: 'K' })
    shape(cell, [[39, 31], [43, 35], [41, 40], [33, 46], [33, 42], [37, 36]], { fill: 'H', stroke: 'K' })
    line(cell, [[33, 45], [33, 64]], 'Z')
    line(cell, [[32, 46], [32, 64]], 'n')
    line(cell, [[28, 43], [28, 49]], 'Z')
    line(cell, [[38, 43], [38, 49]], 'Z')
    // Left arm, hand in the pocket
    shape(cell, [[44, 36], [49, 39], [53, 50], [50, 57], [42, 61], [39, 57], [46, 51], [43, 43]], { fill: 'N', stroke: 'K' })
    shape(cell, [[49, 42], [53, 50], [50, 57], [43, 61], [41, 59], [48, 54], [50, 50]], { fill: 'n', over: 'N' })
    line(cell, [[38, 54], [41, 62]], 'K')
    // Right arm raised with the paddle
    shape(cell, [[22, 36], [17, 39], [8, 50], [11, 56], [17, 55], [23, 47]], { fill: 'N', stroke: 'K' })
    shape(cell, [[8, 51], [11, 55], [17, 54], [21, 48], [15, 51]], { fill: 'n', over: 'N' })
    shape(cell, [[7, 43], [7, 51], [14, 52], [15, 43]], { fill: 'N', stroke: 'K' })
    shape(cell, [[10, 28], [12, 28], [12, 40], [10, 40]], { fill: 'D', stroke: 'K' })
    put(cell, strip(`
      ....KKKKKKK....
      ..KKOOOOOOOKK..
      .KOOWWWWWWWOOK.
      .KOWWWWWWWWWOK.
      KOWWKKWWKKKWWOK
      KOWWWKWWKWKWWOK
      KOWWWKWWKWKWWOK
      KOWWWKWWKWKWWOK
      KOWWWKWWKWKWWOK
      KOWWKKKWKKKWWOK
      .KOWWWWWWWWWOK.
      .KOOWWWWWWWOOK.
      ..KKOOOOOOOKK..
      ....KKKKKKK....`), 4, 16)
    put(cell, strip(`
      .KKKKKKK.
      KSSSSSSSK
      KsssssSSK
      KSSSSSSSK
      KsssssSSK
      .KSSSSSK.
      .KKKKKKK.`), 7, 37)
    // Head
    put(cell, ['.KK', 'KSS', 'KsS', 'KSS', '.KK'], 19, 17)
    put(cell, ['KK.', 'SSK', 'SsK', 'SSK', 'KK.'], 44, 17)
    shape(cell, [[22, 10], [22, 21], [24, 28], [29, 33], [36, 33], [41, 28], [43, 21], [43, 10], [32, 6]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 11], [43, 22], [41, 27], [40, 25], [41, 11]], { fill: 's', over: 'S' })
    shape(cell, [[22, 10], [43, 10], [43, 12], [32, 11], [23, 13]], { fill: 's', over: 'S' })
    shape(cell, [[22, 22], [24, 29], [29, 34], [36, 34], [41, 29], [43, 22], [40, 24], [36, 23], [29, 23], [25, 24]], { fill: 'B', over: 'Ss' })
    shape(cell, [[26, 29], [39, 29], [36, 34], [29, 34]], { fill: 'b', over: 'B' })
    shape(cell, [[21, 8], [20, 13], [21, 18], [23, 17], [24, 10]], { fill: 'T', stroke: 'K' })
    shape(cell, [[44, 8], [45, 13], [44, 18], [42, 17], [41, 10]], { fill: 'T', stroke: 'K' })
    shape(cell, [[20, 12], [20, 7], [23, 2], [29, 1], [37, 2], [42, 4], [45, 8], [44, 12], [41, 10], [36, 9], [32, 10], [28, 9], [24, 11]], { fill: 'G', stroke: 'K', smooth: true })
    shape(cell, [[21, 9], [27, 7], [32, 8], [37, 6], [45, 12], [41, 10], [36, 9], [32, 10], [28, 9], [23, 12]], { fill: 'g', over: 'G' })
    shape(cell, [[23, 4], [28, 2], [33, 3], [27, 5], [22, 8]], { fill: 'L', over: 'G' })
    shape(cell, [[34, 3], [39, 4], [44, 8], [38, 6], [33, 5]], { fill: 'L', over: 'Gg' })
    softenHairline(cell, [22, 43], [8, 12, 18])
    line(cell, [[25, 14], [29, 14]], 'D')
    line(cell, [[36, 14], [40, 14]], 'D')
    const smallLens = ['KKKKKKKKK', 'KSSSSSSSK', 'KSWKKWSSK', 'KSWKKWSSK', 'KSSSSSSSK', '.PPPPPPP.']
    put(cell, smallLens, 23, 16)
    put(cell, mirror(smallLens), 34, 16)
    line(cell, [[31, 17], [34, 17]], 'K')
    put(cell, ['ss', 'ss'], 32, 21)
    put(cell, ['DMMMMMMD', '.WWWWWW.', '..ssss..'], 29, 25)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
