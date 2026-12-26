// Application lifecycle, simulation order and reproducible entry views.
;(() => {
  "use strict"
  const { vehicles, landmarks } = ValeWorldData
  const { sound, score } = ValeAudio
  const { climate, tick } = ValeWeather
  const { populate, routines } = ValeNpcs
  const { move } = ValePlayer
  const { progress } = ValeTasks
  const { flare, combat, spawn } = ValeCombat
  const { world } = ValeRenderWorld
  const { cover } = ValeCover
  const { chart } = ValeMap
  const { hud, modal } = ValeHud
  const { bind, keys } = ValeInput
  let g = (window.__game = {
    get roadsRemaining() {
      return ValeRoads.remaining(this)
    },
    get lanternCount() {
      return this.lanterns.size
    },
  })
  function start(shot = "play") {
    let vehicle = shot === "vehicle",
      night = shot === "night"
    let home = landmarks[vehicle || night ? 51 : 49]
    let x = home.x + (vehicle ? -245 : night ? -105 : shot === "map" ? 410 : 0),
      y = home.y + (vehicle ? 25 : night ? 85 : shot === "map" ? 780 : 110)
    Object.assign(g, {
      mode: ["map", "cover"].includes(shot) ? shot : "play",
      player: { x, y, vx: 0, vy: 0, vehicle: vehicle ? 1 : 0, face: 1, stride: 0 },
      camera: { x, y, zoom: 1 },
      mouse: { x: 0, y: 0 },
      time: night ? 122 : 0,
      hour: night ? 22 : vehicle ? 17 : 6,
      sanity: 100,
      longNight: 0,
      ash: 3,
      owned: new Set(),
      equipped: [],
      lanterns: new Set(),
      done: new Set(),
      tasksDone: 0,
      choices: [],
      mercy: 0,
      active: null,
      ending: null,
      site: null,
      pin: null,
      particles: [],
      enemies: [],
      cursor: 0,
      toast: 0,
      cool: 0,
      hurt: 0,
      shake: 0,
      pulse: 0,
      hunt: 5,
      reduced: g.reduced ?? matchMedia("(prefers-reduced-motion: reduce)").matches,
      sound,
      has(i) {
        return this.equipped.slice(0, this.player.vehicle === 1 ? 6 : 3).includes(i)
      },
      transport() {
        return vehicles[this.player.vehicle - 1] || "On foot"
      },
      heal(n) {
        this.sanity = Math.min(100, this.sanity + n)
      },
      say(message) {
        this.message = message
        this.toast = 2.3
        document.querySelector("output").textContent = message
      },
    })
    ValeRoads.reset(g)
    g.preview = vehicle || night
    climate(g)
    g.npcs = populate(g.phase)
    if (night || shot === "map") {
      g.site = landmarks[48]
      g.done.add(147)
      g.tasksDone = 1
      g.mode = "choice"
      ValeTasks.choose(g, true)
      g.time += 1.7
      if (!night) {
        g.mode = "map"
        g.departure = null
        g.toast = 0
      }
    }
    if (night) {
      spawn(g, { x: x - 299, y: y - 110 })
    }
  }
  function load() {
    start(new URLSearchParams(location.hash.slice(1)).get("shot") || "cover")
  }
  load()
  window.onhashchange = load
  bind(g, () => start())
  let prev = performance.now()
  function frame(now) {
    let dt = Math.min(0.04, (now - prev) / 1000)
    prev = now
    if (g.mode === "play" && !g.preview) {
      g.toast = Math.max(0, g.toast - dt)
      tick(g, dt)
      move(g, keys, dt)
      routines(g, dt)
      progress(g, dt)
      combat(g, dt)
      if (keys.f || keys.click) flare(g)
      if (g.sanity <= 0 || g.longNight >= 1) g.mode = "lose"
    }
    // Let the final crossing play before the ending covers the world.
    let farewell = g.mode === "win" && g.departure && g.time - g.departure.start < 4
    if (farewell) g.time += dt
    score(g)
    let t = g.reduced ? 0 : g.time
    if (g.mode === "cover") cover(g.reduced ? 0 : now * 0.001)
    else if (g.mode === "map") chart(g)
    else {
      world(g, t)
      if (g.mode === "play" || farewell) hud(g)
      else modal(g, t)
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})()
