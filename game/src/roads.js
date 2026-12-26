// One ledger per run. The atlas, collisions and road count read the same cuts.
const ValeRoads = (() => {
  "use strict"
  const { routes, distance } = ValeWorldData
  function reset(g) {
    g.severed = new Set()
    g.judged = new Set()
    g.departure = null
    g.pressure = 0
  }
  const closed = (g, edge) => g.severed.has(edge.id)
  const remaining = (g) => routes.length - g.severed.size
  const point = ({ a, b }, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
  function resolve(g, ghost, mercy) {
    let edge = routes[ghost.route]
    g.judged.add(ghost.id)
    if (mercy) {
      g.severed.add(edge.id)
      g.departure = { ghost, edge, start: g.time }
      g.heal(30)
      g.sound("release")
      g.say(ghost.name + " took " + edge.name + " home")
      g.toast = 4
    } else {
      g.departure = null
      g.pressure++
      g.sanity -= 5
      g.sound("hit")
      g.say(ghost.name + " banished  ·  " + edge.name + " stays open  ·  −5 sanity")
    }
  }
  function projection(p, { a, b }) {
    let dx = b.x - a.x,
      dy = b.y - a.y
    return ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)
  }
  // Keep junctions accessible. A ghost ferry can follow the lost right of way.
  function passage(g, p) {
    for (let id of g.severed) {
      let e = routes[id],
        t = Math.max(0, Math.min(1, projection(p, e)))
      if (distance(point(e, t), p) < 115) return true
    }
    return false
  }
  return { reset, closed, remaining, point, resolve, projection, passage }
})()
