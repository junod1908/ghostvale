// Survey chart and mouse waypoint selection.
const ValeMap = (() => {
  "use strict"
  const { c, ink, bone, gold, mint, rose, rect, oval, line, glow, diamond, label } = ValePaint
  const { regions, landmarks, routes, hash, distance } = ValeWorldData
  const { river, bank } = ValePlayer
  const { objective } = ValeTasks
  const xy = (p) => ({ x: p.x * 0.105 + 73, y: p.y * 0.095 + 107 })
  function pick(p) {
    return landmarks.find((a) => distance(p, xy(a)) < 17)
  }
  function navigate(g, k) {
    let dir = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[k]
    if (!dir) return
    let from = pick(g.mouse) || g.player,
      best = Infinity,
      point
    for (let n of landmarks) {
      let dx = n.x - from.x,
        dy = n.y - from.y
      let ahead = dx * dir[0] + dy * dir[1]
      let cost = ahead + 2 * Math.abs(dx * dir[1] - dy * dir[0])
      if (ahead > 80 && cost < best) {
        point = n
        best = cost
      }
    }
    if (point) g.mouse = xy(point)
  }
  function chart(g) {
    rect(0, 0, 1280, 720, "#06121e")
    label("Atlas of the Vale", 55, 66, 42, bone, "left", true)
    label(
      "18 regions   ·   108 landmarks   ·   Roads remaining " + g.roadsRemaining,
      1221,
      60,
      21,
      mint,
      "right",
    )
    for (let n of regions) {
      let { x, y } = xy(n)
      rect(x - 94, y - 85, 188, 170, n.color + "68")
      for (let j = 0; j < 36; j++) {
        let u = x - 90 + hash(n.id * 47 + j) * 169,
          v = y - 69 + hash(j + 50) * 148
        line([u, v, u + 5, v - 8, u + 12, v], "#9dedda21", 1.5)
      }
    }
    for (let y = 0; y < 5400; y += 7) {
      let p = xy({ x: river(y), y }),
        w = bank(y) * 0.105
      rect(p.x - w, p.y, w * 2, 2, "#27768a")
    }
    for (let e of routes) {
      let a = xy(e.a),
        b = xy(e.b)
      if (ValeRoads.closed(g, e)) {
        c.setLineDash([4, 6])
        line([a.x, a.y, b.x, b.y], "#ff859480", 3)
        c.setLineDash([])
        continue
      }
      if (e.moon && !g.open) c.setLineDash([5, 5])
      line([a.x, a.y, b.x, b.y], e.moon && !g.open ? rose : "#94c9b3", 1.8)
      c.setLineDash([])
    }
    for (let n of landmarks) {
      let { x, y } = xy(n)
      if (n.kind) oval(x, y, 4, 4, bone)
      else {
        diamond(x, y, 13, ink)
        diamond(x, y, 10, g.lanterns.has(n.region) ? gold : mint)
        diamond(x, y, 5, ink)
      }
    }
    for (let r of regions) {
      let { x, y } = xy(r)
      rect(x - 82, y - 85, 164, 24, "#07121ecc")
      label(r.name, x, y - 67, 18, bone, "center", true)
    }
    let a = xy(g.player),
      b = xy(objective(g).spot)
    glow(b.x, b.y, 32, "#ff9226")
    diamond(b.x, b.y, 13, gold)
    if (g.pin) {
      let p = xy(g.pin)
      oval(p.x, p.y, 10, 10, rose)
    }
    oval(a.x, a.y, 12, 12, ink)
    line([a.x, a.y - 10, a.x + 8, a.y + 8, a.x, a.y + 4, a.x - 8, a.y + 8], bone, 1, true)
    let taken
    for (let id of g.severed) {
      let { x, y } = xy(ValeRoads.point(routes[id], 0.5))
      if (distance(g.mouse, { x, y }) < 17) taken = routes[id].name
      glow(x, y, 36, rose, 0.6)
      oval(x, y, 14, 14, ink)
      for (let d of [-9, 9]) line([x - 9, y - d, x + 9, y + d], rose, 5)
    }
    let h = pick(g.mouse)
    if (h) {
      let q = xy(h)
      c.beginPath()
      c.arc(q.x, q.y, 14, 0, Math.PI * 2)
      c.strokeStyle = gold
      c.lineWidth = 2
      c.stroke()
    }
    label(
      taken || (h ? h.name + "  ·  Enter to pin" : "M   Return     /     Arrows or click to pin"),
      56,
      675,
      19,
      taken ? rose : bone,
      "left",
      false,
      450,
    )
    label("◆   Task", 537, 675, 18, gold)
    label("◇   Lantern", 665, 675, 18, mint)
    label(g.open ? "Moon roads open" : "- -   Moon gate", 838, 675, 18, g.open ? mint : rose)
    label("×   Taken", 1094, 675, 20, rose)
  }
  return { pick, chart, navigate }
})()
