// Thomas S: full brown hair swept to the side, slate eyes, wide smile,
// taupe blazer, black V-neck, charcoal trousers and shoes.
// The portrait and figure follow public/spritesheets/thoms.s.png, which was made
// elsewhere. Don't build the sheet from this file: `frame` is an older design.
export default ({ strip, mirror, grid, put, line, shape }) => {
  const palette = {
    // Lowercase: colors sampled from public/spritesheets/thoms.s.png
    a: [26, 20, 16],
    b: [251, 249, 242],
    c: [170, 104, 72],
    d: [84, 116, 140],
    e: [248, 198, 153],
    f: [108, 101, 104],
    g: [122, 68, 48],
    h: [134, 127, 129],
    i: [164, 157, 157],
    j: [114, 76, 46],
    k: [42, 60, 78],
    l: [34, 29, 27],
    m: [122, 154, 174],
    n: [166, 116, 72],
    o: [78, 51, 30],
    p: [253, 216, 180],
    q: [235, 178, 132],
    r: [196, 104, 88],
    s: [186, 180, 179],
    t: [35, 28, 24],
    u: [58, 37, 22],
    v: [96, 64, 38],
    w: [88, 50, 34],
    x: [150, 143, 145],
    y: [222, 160, 116],
    z: [190, 122, 84],
    // Uppercase: clothes
    T: [31, 29, 29], // V-neck
    U: [70, 65, 67], // V-neck edge
    P: [66, 62, 64], // trousers
    Q: [44, 41, 43], // trouser shadow
    O: [52, 48, 49], // shoes
    S: [93, 85, 85] // shoe highlight
  }

  // The portrait and figure enlarge the idle front frame of thoms.s.png. Points use
  // that frame's 32 x 32 coordinates, and `at` converts them to the larger picture.
  // Both sides of the body are mirrored around x 16.
  const flip = points => points.map(([x, y]) => [32 - x, y])
  const bothSides = draw => [points => points, flip].forEach(draw)

  // Pixel details that keep their size in both pictures. Viewer's left side.
  const brow = strip(`
    ..uuuuuuu.
    uuuuuuuuuu
    uuu.....uu`)
  const eye = strip(`
    ..aaaaaaa.
    .aaaaaaaaa
    aabbkkkkba
    aabbkbtkb.
    .abbkttkb.
    ..bbdmmdb.
    ...yyyyy..`)
  const mouths = {
    closed: strip(`
      w..........w
      ww........ww
      .wwwwwwwwww.
      ...zzzzzz...
      ............
      ............`),
    half: strip(`
      ww........ww
      wwwwwwwwwwww
      .wbbbbbbbbw.
      ..wbbbbbbw..
      ...zzzzzz...
      ............`),
    open: strip(`
      wwwwwwwwwwww
      wbbbbbbbbbbw
      .wbbbbbbbbw.
      .wggggggggw.
      ..wgrrrrgw..
      ...wwwwww...`)
  }

  function body(cell, at) {
    const draw = (points, options) => shape(cell, points.map(at), options)
    const stroke = (points, letter) => line(cell, points.map(at), letter)
    bothSides((side, right) => {
      // Trousers and shoes
      draw(side([[11, 24], [16, 24], [15.7, 31], [11.2, 31]]), { fill: 'P', stroke: 'a' })
      draw(side(right ? [[11.4, 24], [12.8, 24], [12.6, 31], [11.4, 31]] : [[14.4, 25], [15.7, 25], [15.5, 31], [14.4, 31]]), { fill: 'Q', over: 'P' })
      draw(side([[11, 30], [15.7, 30], [15.7, 32], [10, 32], [10, 30.8]]), { fill: 'O', stroke: 'a' })
      stroke(side([[11.6, 30.6], [14.4, 30.6]]), 'S')
    })
    // V-neck and neck
    draw([[12, 17], [20, 17], [20, 25.3], [12, 25.3]], { fill: 'T', stroke: 'a' })
    draw([[12.8, 16], [19.2, 16], [18.4, 18.6], [16, 20.6], [13.6, 18.6]], { fill: 'y' })
    draw([[12.8, 16], [19.2, 16], [18.6, 18.4], [13.4, 18.4]], { fill: 'z', over: 'y' })
    stroke([[13.2, 18.6], [16, 21], [18.8, 18.6]], 'U')
    bothSides((side, right) => {
      // Hand, open blazer, lapel and sleeve
      draw(side([[8, 23.5], [11, 23.5], [11, 25.6], [10.2, 26.2], [8.6, 26.2], [7.8, 25.4]]), { fill: 'e', stroke: 'a' })
      draw(side([[8.3, 25.2], [10.8, 25.2], [10.2, 26], [8.7, 26]]), { fill: 'q', over: 'e' })
      draw(side([[13, 17.4], [10, 18.4], [10.6, 25.4], [14, 25.4], [14.2, 21]]), { fill: 'i', stroke: 'a' })
      draw(side([[13, 17.6], [12, 19.6], [12.7, 20.4], [12.3, 21], [13.9, 24.8], [14.2, 21]]), { fill: 's', stroke: 'f' })
      draw(side([[11.6, 18], [9.4, 18.6], [8.2, 20], [7.6, 22], [7.4, 24], [10.9, 24.3], [11.4, 21]]), { fill: 'i', stroke: 'a' })
      draw(side(right ? [[9.6, 18.6], [8.2, 20], [7.4, 24], [8.6, 24], [9.2, 21]] : [[11.6, 19.5], [10.2, 20.5], [9.8, 24.2], [10.9, 24.2]]), { fill: 'h', over: 'i' })
      draw(side([[7.4, 23.2], [11, 23.4], [11, 24.3], [7.4, 24]]), { fill: 'h', over: 'i' })
    })
  }

  function head(cell, at, mouth) {
    const draw = (points, options) => shape(cell, points.map(at), options)
    const stroke = (points, letter) => line(cell, points.map(at), letter)
    const detail = (art, x, y) => {
      const [px, py] = at([x, y])
      put(cell, art, Math.round(px - art[0].length / 2), Math.round(py))
    }
    bothSides(side => {
      draw(side([[9.4, 10.6], [7.6, 10.5], [6.8, 11.2], [6.9, 12.6], [7.9, 13.9], [9.6, 14.2]]), { fill: 'e', stroke: 'a' })
      draw(side([[9.4, 11.5], [8.1, 11.6], [8.2, 12.6], [9.4, 13.4]]), { fill: 'y', over: 'e' })
    })
    // Wide face with a narrow chin
    const face = [[9, 5], [9, 13.2], [10.2, 15.2], [13.2, 17.2], [15, 18.1], [17, 18.1], [18.8, 17.2], [21.8, 15.2], [23, 13.2], [23, 5]]
    draw(face, { fill: 'e', stroke: 'a' })
    draw([[23, 6], [21.9, 6], [22, 12.5], [20.6, 14.8], [16.6, 17.4], [17, 18], [19, 17.2], [22, 15], [23, 13]], { fill: 'q', over: 'e' })
    draw([[9.3, 8], [10.1, 8], [10, 13], [11.5, 15.4], [10.2, 15.2], [9.3, 13.2]], { fill: 'q', over: 'e' })
    // Soft edge between face and ears
    bothSides(side => stroke(side([[9, 10], [9, 13.4]]), 'y'))
    // Shadow under the fringe
    draw([[9, 6], [23, 6], [22.5, 8], [18.5, 7], [17, 8.2], [15, 6.9], [11, 7.2], [10, 9]], { fill: 'q', over: 'e' })

    const outer = [[8.7, 11], [7.5, 9.4], [7.3, 7.2], [6.2, 6.2], [6.6, 5.2], [8, 4.2], [9.6, 2.9], [12, 1.9], [14.4, 1], [18.6, 1], [20.4, 2], [22, 3], [23.8, 4], [24.4, 5.6], [25.4, 7], [24.8, 8.6], [24.3, 10], [23.6, 11]]
    const fringe = [[23, 10.8], [22.8, 8.6], [21.9, 6.6], [20, 5.8], [18.3, 6], [17.2, 7.3], [16.2, 6.6], [15.6, 5.8], [12.4, 5.8], [10.6, 6.6], [9.9, 8.6], [9.3, 10.8]]
    draw([...outer, ...fringe], { fill: 'v' })
    // Dark roots above the fringe and at the sides
    draw([[6, 6], [9, 4.8], [12, 4.3], [16, 4.2], [15.6, 6.2], [12, 6], [10, 8], [9, 11], [7, 9]], { fill: 'o', over: 'v' })
    draw([[17.4, 7.5], [19, 4.8], [22, 5], [23.4, 8], [24.4, 11], [22.8, 11], [21.6, 6.8], [19, 6]], { fill: 'o', over: 'v' })
    // Locks swept up from the parting
    draw([[7.4, 5.2], [10, 3.4], [13, 2.4], [17, 1.6], [15.8, 3.4], [12, 4], [9, 5]], { fill: 'j', over: 'vo' })
    draw([[10.2, 3.8], [12.6, 2.9], [16.2, 2.2], [15.2, 3.2], [12, 3.7]], { fill: 'n', over: 'vj' })
    draw([[16, 5.4], [16.6, 3.2], [18.4, 1.8], [20.6, 2.6], [22.6, 4.2], [20, 4], [18, 4.6], [17, 6]], { fill: 'j', over: 'vo' })
    draw([[17.2, 4], [18.4, 2.5], [20.4, 3], [19.2, 3.5], [17.8, 4.6]], { fill: 'n', over: 'vj' })
    draw([[22, 4.9], [23.6, 5.2], [24.8, 7.2], [24, 8], [23, 6.6]], { fill: 'n', over: 'vo' })
    stroke([[16, 5.8], [16.4, 3.4], [18, 1.8]], 'u')
    stroke([[8, 6.6], [10, 5.2], [13, 4.4], [15.6, 4.2]], 'u')
    stroke(fringe, 'u')
    stroke(outer, 'a')

    detail(brow, 12, 8.7)
    detail(mirror(brow), 20, 8.7)
    detail(eye, 12, 10.6)
    detail(mirror(eye), 20, 10.6)
    detail(['.q..', '.qy.', 'yzzy'], 16, 12.4)
    detail(mouths[mouth], 16, 14.4)
  }

  // The small sprite has a heavy outline, so the silhouette gets one extra pixel.
  function outline(cell) {
    const filled = cell.map(row => row.map(letter => letter !== '.'))
    cell.forEach((row, y) => row.forEach((_, x) => {
      if (!filled[y][x] && (filled[y][x - 1] || filled[y][x + 1] || filled[y - 1]?.[x] || filled[y + 1]?.[x])) row[x] = 'a'
    }))
  }

  // Head and shoulders for dialogue, 64 x 64. Only the mouth changes between frames.
  function portrait(mouth) {
    const cell = grid(64, 64)
    const at = ([x, y]) => [31.5 + (x - 16) * 2.7, y * 2.7 - 1]
    body(cell, at)
    head(cell, at, mouth)
    outline(cell)
    return cell
  }

  // Full figure, 64 x 96, with the same proportions and stance as the small sprite.
  function figure() {
    const cell = grid(64, 96)
    const at = ([x, y]) => [31.5 + (x - 16) * 3, y * 3 - 1]
    body(cell, at)
    head(cell, at, 'half')
    outline(cell)
    return cell
  }

  // Walking sheet: head facing down
  const hairTop = strip(`
    .....aaaaaaaaaa.....
    ...aajnnnnjjojjaa...
    ..ajnnnnjjonjjojja..
    .ajnnnjjoojnjoojooa.`)
  const headFront = [...hairTop, ...strip(`
    .ajjnjjoojjjjoojooa.
    .ajooqyyojjyeeqooja.
    .aooqeeeeeeeeeeyooa.
    .aovejjjeeeejjjeyva.
    .avyeeeeeeeeeeeeyva.
    wwvyettteeeettteyvww
    weyyebkteeeetkbeyyew
    weyyebkbeeeebkbeyyew
    .wwyeeeeeyyeeeeeyww.
    ..wyqeewbbbbweeqyw..
    ..wyeeeewwwweeeeyw..
    ...wyeeeeeeeeeeyw...
    ....wwyeeeeeeyww....
    ......wwwwwwww......`)]

  // Head facing up
  const headBack = [...hairTop, ...strip(`
    .ajnnjjjjnnjjjjjooa.
    .ajnjjjjnnnjjjjjooa.
    .ajnjjjjnnjjjjjoooa.
    .ajjjjojjjjjojjoooa.
    .aojjjojjjjjojjoooa.
    wwojjoojjjjoojooooww
    wevojoojjjjoojooovew
    weyvooojoojoooovvyew
    .wwvvoooooooooovvww.
    ..wvvvoooooooovvvw..
    ..wyvvvvoooovvvvyw..
    ...wyyvvvvvvvvyyw...
    ....wyyyyyyyyyyw....
    .....wyyyyyyyyw.....`)]

  // Head facing left. The right view is mirrored.
  const headSide = strip(`
    .....aaaaaaaaa......
    ...aajnnnjjjjjaa....
    ..ajnnnjjnnjjjjja...
    .ajnnjjoonnjjojjja..
    .ajjjoojjjjoojjjoa..
    .aoooqeoojjojjjooa..
    ..weeeeeeoojojjooa..
    ..wejjjeeeoojjoooa..
    ..weeeeeeevoojoova..
    ..wettteeevvwwovva..
    ..wekbeeeevweewvva..
    .weekbeeeeyweywvvw..
    .weeeeeeeyyweywvw...
    ..wweeeeeyyywwyw....
    ..wbbweeeeyyyyyw....
    ..wewweeeyyyyyw.....
    ...weeeeyyyyww......
    ....wwwwwwyyw.......`)

  // Open blazer over the V-neck
  const bodyFront = strip(`
    ....ahsTeeeeTsha....
    ...ahisTTeeTTsiha...
    ...aiisTTTTTTsiia...
    ...aiissTTTTssiia...
    ...aiiisTTTTsiiia...
    ...aiiiaTTTTaiiia...
    ...aiiiaTTTTaiiia...
    ...ahiiaTTTTaiiha...
    ...ahhhaPPPPahhha...`)
  const bodyBack = strip(`
    ....ahiissssiiha....
    ...ahiiiiiiiiiiha...
    ...aiiiiiiiiiiiia...
    ...aiiiiiiiiiiiia...
    ...aiiiiiiiiiiiia...
    ...aiiiiihhiiiiia...
    ...aiiiiihhiiiiia...
    ...ahiiiihhiiiiha...
    ...ahhhhhaahhhhha...`)
  const bodySide = strip(`
    .....aTTsiiiha......
    .....aTsiiiiiha.....
    .....aTsiiiiiha.....
    .....aTsiiiiiha.....
    .....aTaiiiiiha.....
    .....aTaiiiiiha.....
    .....aTaiiiiiha.....
    .....aPaiiiiiha.....
    .....aPahhhhhha.....`)

  const legsIdle = strip(`
    ....aPPPPaaPPPPa....
    ....aPPPa..aPPPa....
    ....aOOOa..aOOOa....
    ....aaaaa..aaaaa....`)
  // Left side of the cell steps forward. Mirror it for the other step.
  const legsStep = strip(`
    ....aPPPPaaQQQQa....
    ....aPPPPaaOOOa.....
    ....aOOOa..aaa......
    ....aaaaa...........`)
  const legsSideIdle = strip(`
    ......aPPPPPPa......
    ......aPPPPPPa......
    .....aOOOOOOa.......
    .....aaaaaaaa.......`)
  // Near leg forward, then far leg forward
  const legsSideNear = strip(`
    .....aPPPPaQQQa.....
    ....aPPPPa.aQQQa....
    ...aOOOOa...aOOOa...
    ...aaaaaa....aaa....`)
  const legsSideFar = strip(`
    .....aQQQQaPPPa.....
    ....aQQQQa.aPPPa....
    ...aOOOOa...aOOOa...
    ...aaaaaa....aaa....`)

  const armIdle = ['.aaa', 'aiia', 'aiia', 'aiia', 'aiia', 'ahha', 'weew', '.ww.']
  const armForward = ['.aaa', 'aiia', 'aiia', 'aiia', 'aiia', 'ahha', 'weew', 'weew', '.ww.']
  const armBack = ['.aaa', 'ahha', 'ahha', 'ahha', 'weew', '.ww.']
  const sideArmIdle = ['.aa.', 'aiia', 'aiia', 'aiia', 'aiia', 'ahha', 'weew', '.ww.']
  const sideArmBack = ['.aaa..', 'aiiia.', 'aiiiia', '.aiiha', '..weew', '..weew', '...ww.']

  function frontOrBack(view, pose) {
    const cell = grid()
    const front = view === 'down', idle = pose === 'idle'
    put(cell, idle ? legsIdle : pose === 'stepA' ? legsStep : mirror(legsStep), 6, 28)
    put(cell, front ? bodyFront : bodyBack, 6, 19)
    // The arm opposite the leading foot swings forward.
    const arm = side => idle ? armIdle : (side === 'right') === (pose === 'stepA') ? armForward : armBack
    put(cell, arm('left'), 6, 19)
    put(cell, mirror(arm('right')), 22, 19)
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
    if (idle) put(cell, sideArmIdle, 14, 19)
    else if (near) put(cell, sideArmBack, 14, 20)
    else put(cell, mirror(sideArmBack), 9, 20)
    put(cell, headSide, 6, idle ? 1 : 2)
    return view === 'left' ? cell : cell.map(row => row.reverse())
  }

  return {
    palette,
    frame: (view, pose) => view === 'down' || view === 'up' ? frontOrBack(view, pose) : side(view, pose),
    portrait,
    figure
  }
}
