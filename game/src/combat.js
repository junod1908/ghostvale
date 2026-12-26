// Lantern pulses, soul fragments and roaming hunters.
const ValeCombat = (() => {
  "use strict"
  const { distance, hash } = ValeWorldData
  function burst(g, p, color, count = 16) {
    for (let i = 0; i < count; i++) {
      let a = hash(g.time + i) * 6.283
      g.particles.push({
        x: p.x,
        y: p.y,
        z: 48,
        vx: Math.cos(a) * 102,
        vy: Math.sin(a) * 102,
        life: 0.55 + hash(i) * 0.4,
        color,
      })
    }
  }
  function spawn(g, p, quest = false) {
    let w = { x: p.x, y: p.y, hp: quest ? 4 : 3, quest, hit: 0 }
    g.enemies.push(w)
    return w
  }
  function flare(g) {
    if (g.cool > 0) return
    g.sound("flare")
    g.cool = g.has(4) ? 0.36 : 0.59
    g.pulse = 0.34
    g.radius = g.has(3) ? 345 : 222
    burst(g, g.player, "#ffcc66", 22)
    for (let w of g.enemies) {
      let d = distance(w, g.player)
      if (d > g.radius) continue
      w.hp -= g.has(2) ? 2 : 1
      w.hit = 0.22
      w.x += (48 * (w.x - g.player.x)) / (d || 1)
      w.y += (48 * (w.y - g.player.y)) / (d || 1)
      g.sound("hit")
      g.shake = 0.45
      if (w.hp <= 0) {
        burst(g, w, "#9affef")
        g.ash++
        if (g.has(7)) g.heal(12)
        g.say("Wraith dispersed   +1 ash")
      }
    }
    g.enemies = g.enemies.filter((w) => w.hp > 0)
  }
  function combat(g, dt) {
    let p = g.player
    for (let key of ["cool", "hurt", "pulse", "shake", "hunt"]) g[key] = Math.max(0, g[key] - dt)
    if (g.dark && g.hunt <= 0 && g.enemies.length < 6) {
      let a = hash(g.time) * 6.28
      spawn(g, { x: p.x + 410 * Math.cos(a), y: p.y + 330 * Math.sin(a) })
      g.hunt = 6 / (1 + g.pressure * 0.08)
    }
    g.enemies = g.enemies.filter((w) => w.quest || (g.dark && distance(w, p) < 960))
    for (let w of g.enemies) {
      w.hit = Math.max(0, w.hit - dt)
      let d = distance(w, p)
      let k = (dt * (g.has(6) ? 52 : 89)) / (d || 1)
      if (d > 29 && !w.hit) {
        w.x += (p.x - w.x) * k
        w.y += (p.y - w.y) * k
      }
      if (d < 56 && !g.hurt) {
        g.hurt = 1.25
        g.shake = 0.66
        g.sanity -= g.has(1) ? 6 : 12
        g.sound("hit")
        burst(g, p, "#ff5974")
      }
    }
    if (!g.dark && g.has(5)) g.heal(dt * 1.5)
    if (g.dark) g.sanity -= dt * 0.22
    g.particles = g.particles.filter((s) => {
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.life -= dt
      s.z += dt * 80
      return s.life > 0
    })
  }
  return { burst, spawn, flare, combat }
})()
