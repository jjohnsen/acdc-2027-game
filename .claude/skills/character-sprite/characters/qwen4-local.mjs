// Simple player: spiky brown hair, teal hoodie, blue jeans, red sneakers.
// Readable at 32 pixels: hair spikes, hoodie color, red shoes.
export default ({ strip, half, mirror, grid, put, line, shape }) => {
  const palette = {
    K: [40, 40, 56], // outline and eyes
    h: [112, 64, 32], // hair shadow
    H: [176, 104, 48], // hair
    s: [224, 152, 104], // skin shadow
    S: [248, 208, 160], // skin
    t: [32, 120, 128], // hoodie shadow
    T: [56, 176, 184], // hoodie
    J: [72, 96, 168], // jeans
    j: [48, 64, 120], // far leg
    R: [224, 64, 56], // sneakers
    r: [160, 40, 40], // sneaker shadow
    W: [248, 248, 248], // shoe soles and cup
    w: [192, 200, 216], // cup lid shadow
  }

  // Spiky hair top, shared by the front and back views
  const hairTop = half(`
    ..K..KK..
    .KK.KK.K.
    KHHKKHHKK
    KHHHHHHHK
    KHHHHHHHK`)

  // Head facing down
  const headFront = [...hairTop, ...strip(`
    KHHHHHHHHHHHHHHHHK
    KHHSShhHHHHhhSSHHK
    KhSSSSShhhhhSSShhK
    KSSSSSSSSSSSSSSSSK
    KSSKKKSSSSSSKKKSSK
    KSSKKKSSSSSSKKKSSK
    .KSSSSSSSSSSSSSSK.
    ..KSSSSSSSSSSSSK..
    ..KsSSSSssSSSSsK..
    ...KKssSSSSssKK...
    ....KKKssssKKK....`)]

  // Head facing up
  const headBack = [...hairTop, ...half(`
    KHHHHHHHH
    KHHHHHHHH
    KHHHHHHHH
    KHHHHHHHH
    KHHHHHHHH
    KHHHHHHHH
    .KHHHHHHH
    ..KHHHHHH
    ..KhhHHHH
    ...KKhhhh
    .....KKsS`)]

  // Head facing left. The right view is mirrored.
  const headSide = strip(`
    ....K..KK..K.......
    ...KKKKKKKKKK......
    ..KHHHHHHHHHHK.....
    ..KHHHHHHHHHHHK....
    ..KHhhHHHHHHHHK....
    ..KHHHHHHHHHHHK....
    ..KhhHHHHHHHHHhK...
    ..KSShhHHHHHHHhK...
    ..KSSSShhhhHHHhK...
    ..KSSSSSShHHHHhK...
    ..KSSKKKShHHHHhK...
    ..KSSKKKSShHHHhK...
    ..KsSSSSSSSShhK....
    ...KKssSSSSsKK.....
    ....KKKKKKKK.......`)

  // Hoodie with a lighter chest panel and pocket
  const bodyFront = strip(`
    ....KTTTTTTTTK....
    ...KTTTTTTTTTTK...
    ...KTTWWWWWWTTK...
    ...KTTWWWWWWTTK...
    ...KTTTTTTTTTTK...
    ...KTTTTttTTTTK...
    ...KTTttttttTTK...
    ...KttttttttttK...
    ...KKKKKKKKKKKK...`)

  // Hoodie from behind, with the hood
  const bodyBack = strip(`
    ....KTTTTTTTTK....
    ...KTTTTTTTTTTK...
    ...KTTttttttTTK...
    ...KTTttttttTTK...
    ...KTTTTTTTTTTK...
    ...KTTTTttTTTTK...
    ...KTTTTttTTTTK...
    ...KttttttttttK...
    ...KKKKKKKKKKKK...`)

  // Hoodie from the left
  const bodySide = strip(`
    .....KTTTTTTK.....
    .....KTTTTTTTK....
    .....KTTTTTTTK....
    .....KTTTTTTTK....
    .....KTTTTTTTK....
    .....KTTTTTTTK....
    .....KTTTTTTTK....
    .....KtttttttK....
    .....KKKKKKKKK....`)

  // Legs seen from the front or back
  const legsIdle = strip(`
    ....KJJJJKKJJJJK....
    ....KJJJJKKJJJJK....
    ....KRRRRKKRRRRK....
    ....KWWWWKKWWWWK....
    ....KKKKKKKKKKKK....`)

  // Left side of the cell steps forward. Mirror it for the other step.
  const legsStep = strip(`
    ....KJJJJKKjjjjK....
    ....KJJJJKKRRRK.....
    ....KRRRK..KWWK.....
    ....KWWK............
    ....KKKK............`)

  // Legs from the left
  const legsSideIdle = strip(`
    ......KJJJJJJJ......
    ......KJJJJJJJ......
    .....KRRRRRRRRK.....
    .....KWWWWWWWWK.....
    .....KKKKKKKKKK.....`)

  // Near leg forward
  const legsSideNear = strip(`
    .....KJJJJJjjjK.....
    ....KJJJJJ.KjjjK....
    ...KRRRRK...KRRRK...
    ...KWWWWK...KWWWK...
    ...KKKKKK....KKKK...`)

  // Far leg forward
  const legsSideFar = strip(`
    .....jjjjJJJJJK.....
    ....Kjjjj.KJJJJK....
    ...KRRRRK...KRRRK...
    ...KWWWWK...KWWWK...
    ...KKKKKK....KKKK...`)

  const armIdle = ['KTTK', 'KTTK', 'KTTK', 'KTTK', 'KSSK', 'KSSK', '.KK.']
  const armForward = ['KTTK', 'KTTK', 'KTTK', 'KTTK', 'KTTK', 'KSSK', 'KSSK', '.KK.']
  const armBack = ['KtTK', 'KtTK', 'KSSK', '.KK.']
  const sideArmIdle = ['.KK.', 'KTTK', 'KTTK', 'KTTK', 'KTTK', 'KSSK', 'KSSK', '.KK.']
  const sideArmBack = ['.KKK..', 'KTTTK.', 'KTTTTK', '.KTTTK', '..KSSK', '..KSSK', '...KK.']

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down'
    const idle = pose === 'idle'
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 27)
    put(cell, front ? bodyFront : bodyBack, 6, 18)
    // The arm opposite the leading foot swings forward.
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 7, 19)
    put(cell, arm('right'), 21, 19)
    put(cell, front ? headFront : headBack, 6, idle ? 0 : 1)
    return cell
  }

  // Drawn facing left. The right view is mirrored.
  function side(view, pose) {
    const cell = grid()
    const idle = pose === 'idle'
    // Swap the steps on the left so the same foot leads stepA in every view.
    const near = pose === (view === 'left' ? 'stepB' : 'stepA')
    put(cell, idle ? legsSideIdle : near ? legsSideNear : legsSideFar, 6, 27)
    put(cell, bodySide, 6, 18)
    // The near arm swings against the near leg.
    if (idle) put(cell, sideArmIdle, 13, 19)
    else if (near) put(cell, sideArmBack, 13, 19)
    else put(cell, mirror(sideArmBack), 9, 19)
    put(cell, headSide, 6, idle ? 0 : 1)
    return view === 'left' ? cell : cell.map(row => row.reverse())
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  const mouths = {
    closed: strip(`
      s......s
      .ssssss.
      ..ssss..`),
    half: strip(`
      ssssssss
      sKKKKKKs
      .ssssss.
      ..ssss..`),
    open: strip(`
      ssssssss
      sKKKKKKs
      ssssssss
      ssRRRRss
      .sRRRRs.
      ..ssss..`)
  }
  const eye = strip(`
    .KKKKK.
    KWWKKWK
    .WWKKW.
    .WWKKW.
    ..WKKW.`)

  function portrait(mouth) {
    const cell = grid(64, 64)
    // Hoodie shoulders running off the bottom edge, with drawstrings
    shape(cell, [[22, 48], [10, 52], [4, 58], [2, 64], [62, 64], [60, 58], [54, 52], [42, 48]], { fill: 'T', stroke: 'K' })
    shape(cell, [[7, 54], [3, 58], [1, 64], [13, 64]], { fill: 't', over: 'T' })
    shape(cell, [[57, 54], [61, 58], [63, 64], [50, 64]], { fill: 't', over: 'T' })
    shape(cell, [[24, 47], [17, 51], [21, 55], [19, 57], [28, 64]], { fill: 't', stroke: 'K' })
    shape(cell, [[40, 47], [47, 51], [43, 55], [45, 57], [36, 64]], { fill: 't', stroke: 'K' })
    line(cell, [[27, 55], [26, 60]], 'W')
    line(cell, [[37, 55], [38, 60]], 'W')
    // Neck
    shape(cell, [[26, 40], [38, 40], [38, 48], [32, 52], [26, 48]], { fill: 's', stroke: 'K' })
    // Ears and head
    put(cell, ['.KK', 'KsS', 'KsS', 'KsS', '.KK'], 12, 26)
    put(cell, ['KK.', 'SsK', 'SsK', 'SsK', 'KK.'], 49, 26)
    shape(cell, [[15, 18], [15, 32], [18, 40], [25, 46], [32, 47], [39, 46], [46, 40], [49, 32], [49, 18], [32, 8]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[49, 20], [48, 33], [45, 40], [38, 46], [32, 47], [38, 44], [43, 39], [46, 32], [46, 20]], { fill: 's', over: 'S' })
    // Spiky hair, same silhouette as the walking sheet
    shape(cell, [[13, 30], [10, 20], [13, 10], [22, 3], [34, 1], [45, 5], [52, 13], [53, 22], [51, 30], [48, 26], [47, 20], [39, 21], [29, 18], [23, 13], [21, 18], [17, 22], [15, 26]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[51, 11], [53, 22], [51, 29], [48, 25], [47, 19], [39, 20], [29, 17], [24, 13], [34, 16], [44, 16]], { fill: 'h', over: 'H' })
    shape(cell, [[11, 19], [13, 29], [16, 23], [14, 19]], { fill: 'h', over: 'H' })
    // Spikes on top
    shape(cell, [[20, 8], [23, 2], [27, 7]], { fill: 'H', stroke: 'K' })
    shape(cell, [[28, 6], [32, 0], [36, 6]], { fill: 'H', stroke: 'K' })
    shape(cell, [[37, 7], [41, 2], [44, 8]], { fill: 'H', stroke: 'K' })
    // Face
    line(cell, [[20, 24], [23, 23], [27, 24]], 'h')
    line(cell, [[37, 24], [41, 23], [44, 24]], 'h')
    put(cell, eye, 20, 27)
    put(cell, mirror(eye), 37, 27)
    put(cell, ['.s.', '.ss', 'sss'], 31, 33)
    put(cell, mouths[mouth], 28, 39)
    return cell
  }

  // Full figure for trainer cards and battles, 64 x 96.
  function figure() {
    const cell = grid(64, 96)
    // Legs and red sneakers
    shape(cell, [[22, 58], [33, 58], [31, 88], [21, 88]], { fill: 'J', stroke: 'K' })
    shape(cell, [[32, 58], [43, 58], [45, 88], [35, 88]], { fill: 'J', stroke: 'K' })
    shape(cell, [[29, 62], [33, 62], [30, 88], [28, 88]], { fill: 'j', over: 'J' })
    shape(cell, [[41, 60], [43, 60], [45, 88], [42, 88]], { fill: 'j', over: 'J' })
    shape(cell, [[21, 87], [31, 87], [31, 95], [16, 95], [16, 91]], { fill: 'R', stroke: 'K' })
    shape(cell, [[35, 87], [45, 87], [50, 91], [50, 95], [35, 95]], { fill: 'R', stroke: 'K' })
    line(cell, [[16, 93], [31, 93]], 'W')
    line(cell, [[35, 93], [50, 93]], 'W')
    // Hoodie torso with pocket and drawstrings
    shape(cell, [[25, 32], [18, 35], [20, 48], [19, 64], [46, 64], [44, 48], [46, 35], [39, 32]], { fill: 'T', stroke: 'K' })
    shape(cell, [[41, 36], [45, 36], [44, 48], [46, 64], [40, 64], [41, 48]], { fill: 't', over: 'T' })
    shape(cell, [[24, 54], [41, 54], [41, 62], [24, 62]], { fill: 't', stroke: 'K' })
    line(cell, [[28, 36], [27, 44]], 'W')
    line(cell, [[37, 36], [38, 44]], 'W')
    // Hood bunched behind the neck
    shape(cell, [[24, 31], [20, 34], [22, 40], [28, 38]], { fill: 't', stroke: 'K' })
    shape(cell, [[40, 31], [44, 34], [42, 40], [36, 38]], { fill: 't', stroke: 'K' })
    // Left arm rests at the side
    shape(cell, [[44, 34], [49, 37], [51, 48], [50, 58], [45, 58], [45, 48], [43, 41]], { fill: 'T', stroke: 'K' })
    shape(cell, [[49, 40], [50, 48], [49, 57], [47, 57], [48, 48]], { fill: 't', over: 'T' })
    shape(cell, [[45, 57], [51, 57], [51, 62], [48, 63], [45, 62]], { fill: 'S', stroke: 'K' })
    // Right arm raised with a paper coffee cup with a lid
    shape(cell, [[20, 34], [15, 37], [9, 48], [12, 53], [17, 52], [22, 45]], { fill: 'T', stroke: 'K' })
    shape(cell, [[10, 48], [12, 52], [17, 51], [18, 48]], { fill: 't', over: 'T' })
    shape(cell, [[10, 42], [18, 42], [18, 48], [10, 48]], { fill: 'S', stroke: 'K' })
    put(cell, strip(`
      .KKKKKKK.
      KwwwwwwwK
      KKKKKKKKK
      KWWWWWWWK
      KWWWWWWWK
      .KWWWWWK.
      .KWWWWWK.
      .KWWWWWK.
      ..KKKKK..`), 9, 28)
    put(cell, ['KKKK.', 'SSSSK', 'KKKKK', 'SSSSK', 'KKKK.'], 14, 40)
    // Head
    shape(cell, [[28, 27], [36, 27], [36, 32], [32, 35], [28, 32]], { fill: 's', stroke: 'K' })
    put(cell, ['.KK', 'KsS', 'KsS', 'KsS', '.KK'], 18, 17)
    put(cell, ['KK.', 'SsK', 'SsK', 'SsK', 'KK.'], 44, 17)
    shape(cell, [[21, 11], [21, 21], [24, 27], [29, 30], [35, 30], [40, 27], [43, 21], [43, 11], [32, 6]], { fill: 'S', stroke: 'K', smooth: true })
    shape(cell, [[43, 13], [43, 21], [40, 27], [35, 30], [32, 30], [38, 26], [41, 20], [41, 13]], { fill: 's', over: 'S' })
    // Spiky hair
    shape(cell, [[20, 19], [18, 12], [20, 5], [27, 0], [36, 0], [43, 4], [46, 11], [45, 19], [42, 16], [41, 12], [35, 13], [29, 11], [26, 8], [24, 12], [21, 15]], { fill: 'H', stroke: 'K', smooth: true })
    shape(cell, [[44, 5], [46, 12], [44, 18], [42, 15], [41, 11], [35, 12], [28, 9], [37, 10]], { fill: 'h', over: 'H' })
    shape(cell, [[26, 4], [28, 0], [31, 4]], { fill: 'H', stroke: 'K' })
    shape(cell, [[33, 3], [36, 0], [38, 4]], { fill: 'H', stroke: 'K' })
    // Face
    put(cell, ['.KK.', 'KWWK.', 'KWWK.', '.KK..'], 24, 15)
    put(cell, ['.KK.', '.KWWK', '.KWWK', '..KK.'], 36, 15)
    put(cell, ['s', 's'], 32, 21)
    put(cell, ['h....h', '.hhhh.'], 29, 24)
    return cell
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}