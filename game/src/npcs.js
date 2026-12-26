// Each soul walks to work, then paces around its station.
const ValeNpcs = (() => {
  "use strict"
  const { npcs, landmarks, distance } = ValeWorldData
  function populate(phase) {
    return npcs.map((n) => {
      let { x, y } = landmarks[n.routine[phase]]
      return { ...n, x: x + 65, y: y + 25, trail: [] }
    })
  }
  function routines(g, dt) {
    for (let n of g.npcs) {
      if (g.judged.has(n.id)) continue
      let site = landmarks[n.routine[g.phase]],
        a = g.time * 0.65 + n.id
      let x = site.x + (n.id % 2 ? -68 : 68) + 25 * Math.cos(a),
        y = site.y + 33 + 20 * Math.sin(a)
      let t = Math.min(1, (dt * 85) / (distance(n, { x, y }) || 1))
      if (!n.trail.length || distance(n, n.trail[0]) > 4) {
        n.trail.unshift({ x: n.x, y: n.y })
        n.trail.length = Math.min(6, n.trail.length)
      }
      n.x += (x - n.x) * t
      n.y += (y - n.y) * t
      n.busy = t === 1
    }
  }
  return { populate, routines }
})()
