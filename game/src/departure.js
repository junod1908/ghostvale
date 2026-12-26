// A torn strip of highway trails from the spirit's hand to the ground.
const ValeDeparture = (() => {
  const { c, local, path, oval, line, glow, wash, diamond, mint, bone } = ValePaint
  const { hash } = ValeWorldData
  function lift(x, y, scale, t, rise = 1) {
    local(x, y, scale, () => {
      let h = 310 * rise + 6 * Math.sin(t * 2)
      let left = [],
        right = [],
        center = []
      for (let i = 0; i <= 72; i++) {
        let u = i / 72,
          w = 8 + 76 * (1 - u) ** 2
        let a = -106 * u - 93 * Math.sin(6.28 * u) + 7 * Math.sin(9 * u + t) * Math.sin(Math.PI * u)
        let b = -h * u
        left.push(a - w, b)
        right.unshift(a + w, b)
        center.push(a, b)
        if (i % 9 === 0) glow(a, b, w + 52, "#26fdef", 0.33)
      }
      line([...left, ...right], wash(-h, 0, "#affff1", "#138797ed", "#07294bf5"), 1, true)
      c.save()
      c.shadowBlur = 13
      c.shadowColor = mint
      for (let edge of [left, right]) line(edge, "#abfff5", 5)
      c.setLineDash([17, 13])
      c.lineDashOffset = -t * 36
      line(center, bone, 5)
      c.restore()
      for (let i = 0; i < 42; i++) {
        let u = (hash(i + 6) + t * 0.17) % 1
        diamond(
          -106 * u - 93 * Math.sin(6.28 * u) + (hash(i + 70) - 0.5) * 246,
          -u * h,
          2 + hash(i) * 5,
          mint,
        )
      }
      local(-34, -h + 42, 1, () => {
        glow(0, -88, 154, "#2bffdf", 0.36)
        path(
          "M-38 -113 Q-26 -206 30 -152 Q53 -133 48 -90 Q57 -53 95 -76 Q84 -32 42 -53 Q44 -9 96 5 Q56 17 27 0 Q39 22 58 27 Q-25 36 -36 -63 Q-54 -33 -81 -37 Q-61 -62 -38 -113Z",
          wash(-170, 33, "#effffb", "#76ffeaeb", "#35e6db30"),
          "#aefff9",
          3,
        )
        path("M-33 -107 Q-33 -134 -9 -153 Q33 -144 30 -108 Q20 -78 -5 -80 Q-26 -82 -33 -107", "#103c51")
        for (let a of [-16, 9]) oval(a, -114, 5, 10, bone)
        path("M-24 -81 L-5 -68 L24 -81 L-4 -44Z", "#14717e")
        diamond(-4, -66, 9, bone)
        glow(-73, -42, 34, mint)
      })
    })
  }
  function play(g, t) {
    let age = g.time - g.departure.start
    if (age >= 4) return
    c.save()
    c.globalAlpha = Math.min(1, (4 - age) * 1.6)
    let rise = g.reduced ? 1 : 1 - (1 - Math.min(1, age / 1.8)) ** 3
    // Pull from the route when in view, or the nearest side of the foreground.
    let midpoint = ValeRoads.point(g.departure.edge, 0.5)
    let anchor = ValeRenderWorld.project(g.camera, midpoint)
    let x = Math.max(305, Math.min(1020, anchor.x))
    if (Math.abs(x - 640) < 250) x = x < 640 ? 370 : 930
    let y = Math.max(540, Math.min(600, anchor.y))
    if (!g.reduced) y -= 570 * Math.max(0, (age - 2.4) / 1.6) ** 2
    lift(x, y, 1, t, rise)
    local(x, Math.max(540, Math.min(600, anchor.y)), 1, () => {
      oval(0, 0, 37, 37, "#170d23")
      glow(0, 0, 66, "#ff375e", 0.55)
      for (let d of [-20, 20]) line([-20, d, 20, -d], "#ff8294", 10)
    })
    c.restore()
  }
  return { lift, play }
})()
