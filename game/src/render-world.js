// North-facing perspective. Ground and sprites share the same near plane.
const ValeRenderWorld = (() => {
  "use strict"
  const { c, ink, bone, gold, mint, rose, local, rect, oval, path, line, wash, glow, diamond, label } =
    ValePaint
  const { hash, distance, regionAt, regions, landmarks, routes } = ValeWorldData
  const { road, river, bank, wet } = ValePlayer
  const { sky, pine, house, fog } = ValeScenery
  const { lamp } = ValeKeeper
  const { transport, spirit } = ValeFigures
  const { objective } = ValeTasks
  const horizon = 210
  function project(cam, p) {
    let s = (cam.zoom * 600) / Math.max(100, 600 + (cam.y - p.y) * cam.zoom)
    return { x: 640 + (p.x - cam.x) * s, y: horizon + (300 * s) / cam.zoom, s }
  }
  function strip(cam, a, b, w, color) {
    let d = distance(a, b),
      x = (w * (a.y - b.y)) / d,
      y = (w * (b.x - a.x)) / d
    let pts = []
    for (let [p, k] of [
      [a, 1],
      [b, 1],
      [b, -1],
      [a, -1],
    ]) {
      let t = project(cam, { x: p.x + k * x, y: p.y + k * y })
      pts.push(t.x, t.y)
    }
    line(pts, color, 1, true)
  }
  function terrain(g) {
    let cam = g.camera,
      r = regionAt(g.player),
      base = regions[r].color
    rect(0, horizon, 1280, 540, wash(horizon, 780, "#7aa99b", base, "#102130"))
    for (let i = -62; i < 14; i++) {
      let y = Math.floor(cam.y / 50) * 50 + i * 50
      let pts = []
      for (let [dy, k] of [
        [0, -1],
        [0, 1],
        [51, 1],
        [51, -1],
      ]) {
        let p = project(cam, { x: river(y + dy) + k * bank(y + dy), y: y + dy })
        pts.push(p.x, p.y)
      }
      line(pts, "#1b5066", 1, true)
      for (let j = 0; j < 7; j++) {
        let p = project(cam, {
          x: river(y) + bank(y) * (hash(i + j * 88) * 2 - 1),
          y: y + hash(i * 7 + j) * 50,
        })
        rect(p.x, p.y, p.s * 48, p.s * 2, "#aaeedd77")
      }
    }
    for (let edge of routes) {
      let { a, b } = edge
      if (
        Math.abs(a.x - cam.x) > 3600 ||
        Math.min(a.y, b.y) > cam.y + 550 ||
        Math.max(a.y, b.y) < cam.y - 3000
      )
        continue
      if (ValeRoads.closed(g, edge)) {
        for (let i = 0; i < 20; i += 2) {
          strip(cam, ValeRoads.point(edge, i / 20), ValeRoads.point(edge, (i + 1) / 20), 58, "#26172d88")
        }
        for (let u of [0.2, 0.5, 0.8]) {
          let { x, y, s } = project(cam, ValeRoads.point(edge, u))
          local(x, y, s, () => {
            glow(0, -41, 90, rose, 0.4)
            for (let d of [-26, 26]) line([-28, -42 - d, 28, -42 + d], rose, 10)
          })
        }
        continue
      }
      let shut = edge.moon && !g.open
      strip(cam, a, b, 72, shut ? "#785264" : "#4a4649")
      strip(cam, a, b, 66, shut ? "#ac8394" : "#a78264")
      strip(cam, a, b, 58, shut ? "#584562" : "#856755")
      for (let i = 0; i <= 22; i++) {
        let p = project(cam, { x: a.x + ((b.x - a.x) * i) / 22, y: a.y + ((b.y - a.y) * i) / 22 })
        if (p.y > 780 || p.x < -160 || p.x > 1440) continue
        if (shut) {
          glow(p.x, p.y - 36 * p.s, 80 * p.s, "#d4a2ff", 0.24)
          diamond(p.x, p.y - 40 * p.s, 9 * p.s, rose)
        } else oval(p.x + (hash(i) * 76 - 38) * p.s, p.y, 12 * p.s, 3 * p.s, "#fadcaa39")
      }
    }
  }
  function foliage(g, queue) {
    let cam = g.camera
    for (let i = -20; i < 6; i++)
      for (let j = -20; j <= 20; j++) {
        let row = Math.floor(cam.y / 126) + i,
          col = Math.floor(cam.x / 126) + j,
          k = row * 187 + col
        let p = { x: (col + hash(k) * 0.94) * 126, y: (row + hash(k + 882) * 0.94) * 126 }
        let { x, y, s } = project(cam, p)
        if (x < -125 || x > 1410 || y > 1060 || wet(p) || road(p, g) !== "wild") continue
        let r = regionAt(p),
          h = hash(k + 107)
        let tree = [1, 15, 13].includes(r) || h > 0.65
        if (y < 770) {
          oval(x, y, 55 * s, 11 * s, "#05102038")
          for (let a = 0; a < 4; a++) {
            let u = x + (hash(k + a) * 125 - 60) * s,
              v = y + Math.sin(a) * 23 * s
            line(
              [u - 5 * s, v, u, v - 12 * s, u + s, v, u + 8 * s, v - 8 * s, u + 6 * s, v],
              "#16263599",
              2 * s,
            )
            if (h > 0.61) diamond(u, v - 10 * s, 3 * s, gold)
          }
        }
        if ((Math.abs(x - 640) < 170 && y > 425) || !tree) continue
        if (
          g.enemies.some((w) => {
            let q = project(cam, w)
            return y > q.y && y - q.y < 340 * s && Math.abs(q.x - x) < 115 * s
          })
        )
          continue
        queue.push({
          y,
          draw: () => {
            if ([4, 5, 11, 14, 16, 17].includes(r)) {
              local(x, y, s * (0.5 + h), () => {
                path("M-22 0 V-76 L-13 -99 L19 -90 L26 0Z", "#172434")
                path("M-22 0 V-76 L-13 -99 L-8 0Z", "#465767")
                diamond(6, -63, 7, mint)
              })
            } else {
              pine(x, y, s * (0.65 + h * 1.32), h > 0.81 ? "#0b1e29" : "#113036")
              if ([0, 3].includes(r)) pine(x, y - 91 * s, s * 0.85, "#b3d4d6")
            }
          },
        })
      }
  }
  function site(g, n, p) {
    let { x, y, s } = p
    oval(x, y, 113 * s, 19 * s, "#030e1966")
    if (!n.kind) {
      let lit = g.lanterns.has(n.region)
      if (lit) {
        rect(x - 18 * s, 0, 36 * s, y, wash(0, y, "#ffd96911", "#ffda7caa"))
        glow(x, y - 125 * s, 144 * s, "#ffad39")
      }
      house(x, y, s * 1.18, n.region % 2, ink, lit ? gold : mint, true)
      rect(x + 92 * s, y - 105 * s, 5 * s, 105 * s, ink)
      rect(x + 91 * s, y - 107 * s, 30 * s, 5 * s, ink)
      if (lit) lamp(x + 115 * s, y - 71 * s, 0.4 * s, g.time)
      else {
        diamond(x + 115 * s, y - 78 * s, 26 * s, ink)
        diamond(x + 115 * s, y - 78 * s, 19 * s, mint)
        diamond(x + 115 * s, y - 78 * s, 13 * s, ink)
      }
    } else house(x, y, s * 0.95, n.id, ink, gold, true)
  }
  function world(g, t) {
    let cam = g.camera,
      p = g.player,
      queue = [],
      target = g.pin || objective(g).spot
    c.save()
    if (!g.reduced) c.translate(Math.sin(t * 110) * 13 * g.shake ** 2, Math.cos(t * 93) * 10 * g.shake ** 2)
    sky(t, horizon, g.dark, cam.x, false, g.phase === "dusk")
    terrain(g)
    foliage(g, queue)
    for (let n of landmarks) {
      let q = project(cam, n)
      if (n.y > cam.y + 480 / cam.zoom || q.y < 253 || q.x < -190 || q.x > 1470) continue
      queue.push({
        y: q.y,
        draw: () => {
          c.save()
          if (q.y > 515 && Math.abs(q.x - 640) < 145 * q.s) c.globalAlpha = 0.28
          site(g, n, q)
          c.restore()
        },
      })
    }
    for (let n of [...g.npcs, ...g.enemies]) {
      if (n.job && g.judged.has(n.id)) continue
      let q = project(cam, n)
      if (q.y > 800 || q.y < 270 || q.x < -80 || q.x > 1370) continue
      queue.push({
        y: q.y,
        draw: () => {
          let bad = !!n.hp
          if (n.job === "Ferryman" && wet(n)) {
            local(q.x, q.y, q.s, () => {
              path("M-84 -31 Q0 -4 84 -31 L57 5 H-56Z", ink, mint, 2)
              line([-55, -115, 28, 14], gold, 3)
            })
          }
          if (n.trail)
            for (let a of n.trail.slice(1)) {
              let b = project(cam, a)
              oval(b.x, b.y - 40 * q.s, q.s * 16, q.s * 35, "#6dffe719")
            }
          spirit(q.x, q.y, q.s * (bad ? 1.34 : 0.86), t, bad, n.id)
          if (n.busy && q.s > 0.47) {
            let bob = Math.sin(t * 4) * 4
            local(q.x, q.y, 0.8 * q.s, () => {
              if (n.job === "Baker") {
                rect(-29, -43 + bob, 59, 5, "#733429")
                oval(2, -50 + bob, 22, 11, gold)
                for (let i = -10; i <= 10; i += 10) line([i, -60 + bob, i + 4, -52 + bob], bone, 3)
              } else if (n.job === "Pupil" || n.job === "Teacher") {
                path("M-30 -58 L0 -51 L30 -58 V-30 L0 -24 L-30 -30Z", bone, ink, 2)
                rect(-2, -50, 4, 25, "#985442")
              } else if (n.job !== "Ferryman") {
                line([13, -27, 35, -71 + bob], gold, 4)
                diamond(35, -71 + bob, 10, mint)
              }
            })
          }
          if (bad)
            for (let i = 0; i < n.hp; i++) diamond(q.x + (i - 1) * 15 * q.s, q.y - 159 * q.s, 7 * q.s, rose)
          else if (q.s > 0.68) {
            let job = n.busy && distance(g.player, n) < 280 ? " · " + n.job : ""
            let title = n.name + job
            let w = title.length * 9 + 18
            rect(q.x - w / 2, q.y - 107 * q.s - 18, w, 25, "#071321db")
            label(title, q.x, q.y - 107 * q.s, 17, mint, "center")
          }
        },
      })
    }
    let v = project(cam, p)
    let { x, y, s } = v
    oval(x, y, (p.vehicle === 1 ? (g.preview ? 283 : 162) : 67) * s, 14 * s, "#00101ab0")
    queue.sort((a, b) => a.y - b.y).forEach((a) => a.draw())
    rect(
      0,
      horizon,
      1280,
      g.weather === "fog" ? 300 : 154,
      wash(horizon, g.weather === "fog" ? 510 : 364, g.dark ? "#396780" : "#95bdb8", "#9ae6db00"),
    )
    if (g.dark) rect(0, horizon, 1280, 510, "#03062763")
    if (g.weather === "rain") {
      rect(0, 0, 1280, 720, "#17315433")
      for (let i = 0; i < 330; i++) {
        let a = hash(i) * 1380 - 50,
          b = (hash(i + 500) * 744 + t * 695) % 744
        line([a, b, a - 6, b + 18], "#d7f6ff60")
      }
    }
    fog(t, 288, "#9cffff", g.weather === "fog" ? 0.29 : 0.09)
    for (let i = 0; i < 19; i++) {
      let a = hash(i * 93 + 41) * 1300 + Math.sin(t * 0.53 + i) * 23
      let b = 354 + hash(i + 309) * 390 + Math.cos(t + i) * 21
      let r = 1.4 + Math.sin(t * 1.7 + i)
      glow(a, b, r * 6, mint, 0.32)
      oval(a, b, r, r, mint)
    }
    if (g.active?.job.type === "Escort" && g.active.stage) {
      let u = project(cam, g.active.soul)
      glow(u.x, u.y - 50, 40, mint)
    }
    if (g.pulse) {
      let r = g.radius * (1 - g.pulse / 0.36) * s
      c.beginPath()
      c.ellipse(x, y, r, r * 0.48, 0, 0, 7)
      c.strokeStyle = gold
      c.lineWidth = (5 * g.pulse) / 0.34
      c.stroke()
    }
    if (!p.vehicle) {
      local(
        x,
        y,
        s,
        () => {
          path("M53 -48 L308 -100 V44Z", "#ffcb5425")
          glow(56, -48, 201, "#ff9e25", 0.45)
        },
        p.face,
      )
    }
    if (g.departure) ValeDeparture.play(g, t)
    transport(p, x, y, s * (p.vehicle === 1 ? (g.preview ? 2.25 : 1.32) : 1), t)
    for (let a of g.particles) {
      let b = project(cam, a)
      diamond(b.x, b.y - a.z * b.s, 6 * a.life, a.color)
    }
    if (!g.reduced && g.hurt > 0.8) rect(0, 0, 1280, 720, "#e113381c")
    c.restore()
    if (g.departure && g.time - g.departure.start < 4) return
    let q = project(cam, target)
    let tx = Math.max(54, Math.min(1226, q.x)),
      ty = Math.max(144, Math.min(582, q.y - 165 * q.s))
    if (q.y > 744) ty = 540
    if (q.y > 744 && target.y > p.y) tx = Math.max(54, Math.min(1226, 640 + (target.x - p.x) * 0.65))
    if (Math.abs(target.x - p.x) > 350 || Math.abs(target.y - p.y) > 300) {
      local(tx, ty, 1, () => {
        c.rotate(Math.atan2(target.y - p.y, target.x - p.x))
        path("M22 -8 L37 0 L22 8Z", gold, ink, 2)
      })
    }
    diamond(tx, ty, 21, ink)
    diamond(tx, ty, 16, gold)
    diamond(tx, ty, 8, ink)
  }
  return { project, world }
})()
