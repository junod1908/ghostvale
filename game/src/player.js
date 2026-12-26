// Ground queries also drive the painted roads and the river on both maps.
const ValePlayer = (() => {
  "use strict"
  const { routes, distance, width, height, regionAt } = ValeWorldData
  function river(y) {
    return 5400 + 95 * Math.sin(y / 235)
  }
  function bank(y) {
    return 87 + 440 * Math.exp(-(((y - 2320) / 330) ** 2))
  }
  const wet = (p) => Math.abs(p.x - river(p.y)) < bank(p.y)
  function road(p, g) {
    let best = 74,
      edge
    for (let r of routes) {
      let { a, b } = r,
        dx = b.x - a.x,
        dy = b.y - a.y
      if (Math.abs(p.x - a.x) > 1200 || Math.abs(p.y - a.y) > 1200) continue
      let t = Math.min(1, Math.max(0, ValeRoads.projection(p, r)))
      let d = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y)
      if (d < 74 && ValeRoads.closed(g, r)) {
        if (t > 0.2 && t < 0.8) return "severed"
        continue
      }
      if (d < best) {
        best = d
        edge = r
      }
    }
    return edge?.moon && !g.open ? "sealed" : edge ? "road" : "wild"
  }
  function ride(g, v) {
    let p = g.player
    if (v === p.vehicle) v = 0
    if (v === 4 && !wet(p) && !ValeRoads.passage(g, p)) {
      let x = river(p.y) + Math.sign(p.x - river(p.y)) * (bank(p.y) - 3)
      if (Math.abs(x - p.x) > 105) return g.say("Approach the riverbank to board")
      p.x = x
    }
    if (v !== 3 && v !== 4 && wet(p) && road(p, g) !== "road") {
      let x = river(p.y) + Math.sign(p.x - river(p.y) || 1) * (bank(p.y) + 4)
      if (Math.abs(x - p.x) > 55) return g.say("Reach a bank or fly with 3")
      p.x = x
    }
    if (v < 3 && road(p, g) === "severed") return g.say("Reach the end of the lost road first")
    p.vehicle = v
    g.sound("bell")
    g.say(g.transport() + (v >= 3 ? "  ·  Travel spends sanity and time" : ""))
  }
  function move(g, keys, dt) {
    let p = g.player,
      v = p.vehicle
    let dx = +(keys.d || keys.arrowright || 0) - (keys.a || keys.arrowleft || 0)
    let dy = +(keys.s || keys.arrowdown || 0) - (keys.w || keys.arrowup || 0)
    let surface = road(p, g),
      fast = surface === "road"
    let speed = [g.has(0) ? 300 : 205, fast ? 430 : 256, fast ? 705 : 155, g.has(11) ? 535 : 365, 570][v]
    if (!fast && v < 3 && [6, 10, 5].includes(regionAt(p))) speed *= 0.68
    let m = speed / (Math.hypot(dx, dy) || 1),
      k = 1 - Math.exp(-dt * [14, 6, 8, 4, 5][v])
    p.vx += (dx * m - p.vx) * k
    p.vy += (dy * m - p.vy) * k
    if (dx) p.face = dx
    let old = { ...p }
    for (let axis of ["x", "y"]) {
      let to = { ...p }
      to[axis] += dt * p["v" + axis]
      if (to.x < 15 || to.y < 15 || to.x >= width - 15 || to.y >= height - 15) continue
      let path = road(to, g)
      if (
        v === 4
          ? !wet(to) && !ValeRoads.passage(g, to)
          : v !== 3 &&
            (path === "severed" ||
              (wet(to) && path !== "road") ||
              (path === "sealed" && surface !== "sealed"))
      ) {
        if (!g.toast)
          g.say(
            v === 4
              ? "Bank reached  ·  0 Walk"
              : path === "severed"
                ? "Road taken  ·  3 Balloon or 4 Ferry  ·  Costs sanity & time"
                : path === "sealed"
                  ? "Moon road sealed  ·  3 Fly"
                  : "4 Ferry   /   3 Fly   /   Find a bridge",
          )
        continue
      }
      p[axis] = to[axis]
    }
    if (g.pin && distance(g.pin, p) < 100) {
      g.say("Reached " + g.pin.name)
      g.pin = null
    }
    let step = distance(old, p)
    if (v >= 3 && step) {
      let fare = step / (v === 3 ? 500 : 1000)
      g.sanity = Math.max(Math.min(1, g.sanity), g.sanity - fare)
      g.longNight += (fare * 2) / 1200
    }
    p.stride += step * 0.055
    if (!v && Math.floor(p.stride / Math.PI) !== Math.floor(old.stride / Math.PI)) g.sound("step")
    let c = g.camera,
      lead = g.reduced ? 0 : 0.24
    c.x += (p.x + p.vx * lead - c.x) * (1 - Math.exp(-dt * 8))
    c.y += (p.y + p.vy * lead - c.y) * (1 - Math.exp(-dt * 8))
    c.zoom += ((v === 3 ? 0.62 : v ? 0.88 : 1) - c.zoom) * dt * 3
  }
  return { river, bank, wet, road, ride, move }
})()
