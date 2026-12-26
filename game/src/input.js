// Keyboard and pointer routing. Modal screens consume input before the world.
const ValeInput = (() => {
  "use strict"
  const { canvas } = ValePaint
  const { unlock, mix, volume } = ValeAudio
  const { ride, river, bank } = ValePlayer
  const { interact, track, jobs, choose } = ValeTasks
  const { regionAt, charms, distance } = ValeWorldData
  const { pick, navigate } = ValeMap
  const { flare } = ValeCombat
  const keys = {}
  function craft(g) {
    let id = g.cursor,
      a = charms[id]
    if (!g.owned.has(id)) {
      if (g.ash < a.cost) return g.sound("step")
      g.ash -= a.cost
      g.owned.add(id)
      g.sound("success")
    }
    if (g.equipped.includes(id)) g.equipped = g.equipped.filter((i) => i !== id)
    else {
      g.equipped.unshift(id)
      g.equipped.length = Math.min(6, g.equipped.length)
    }
  }
  function press(g, k, reset) {
    let m = g.mode,
      num = Number(k)
    if (k === "u") {
      mix.mute = !mix.mute
      volume()
      return
    }
    if (k === "-" || k === "=" || k === "+") {
      volume(k === "-" ? -0.1 : 0.1)
      return
    }
    if (k === "r") {
      g.reduced = !g.reduced
      return
    }
    if (m === "cover") {
      if (k === "h") {
        g.back = m
        g.mode = "help"
      }
      if (["enter", " ", "e"].includes(k)) {
        g.mode = "play"
        g.sound("bell")
        g.say("E   Enter Dawn Bakery   ·   Choose one memory")
      }
      return
    }
    if (m === "lose" || m === "win") {
      if (m === "win" && k === "e") g.mode = "play"
      if (k === "enter") reset()
      return
    }
    if (m === "play") {
      let menu = { m: "map", h: "help", escape: "pause", p: "pause", c: "craft", j: "jobs" }[k]
      if (menu) {
        g.mode = menu
        g.cursor = 0
        g.back = "play"
        return
      }
      if (k === "e") interact(g)
      if (k === "t") {
        let n = g.npcs.find((n) => !g.judged.has(n.id) && distance(n, g.player) < 165)
        if (!n) return g.say("Move closer to a ghost")
        g.sound("ghost")
        g.site = n
        g.mode = "talk"
      }
      if (k === "f") flare(g)
      if (k === "tab") {
        if (g.player.vehicle === 3 && Math.abs(g.player.x - river(g.player.y)) > bank(g.player.y) + 105)
          ride(g, 0)
        else ride(g, (g.player.vehicle + 1) % 5)
      }
      if (/^[0-4]$/.test(k)) ride(g, num)
      return
    }
    if (k === "escape" || k === { map: "m", help: "h", pause: "p", craft: "c", jobs: "j" }[m]) {
      g.mode = m === "help" ? g.back : "play"
      return
    }
    if (m === "map") {
      navigate(g, k)
      if (k === "enter") {
        g.pin = pick(g.mouse)
        g.mode = "play"
      }
    }
    if (m === "choice" && (num === 1 || num === 2)) choose(g, num === 1)
    if (m === "talk" && k === "e") {
      let a = jobs(g.site.region).find((t) => t.owner === g.site.id && !g.done.has(t.id))
      if (a) track(g, a)
      else g.mode = "play"
    }
    if (m === "inside" && k === "b" && g.ash >= 2 && g.sanity < 100) {
      g.ash -= 2
      g.heal(40)
      g.sound("bell")
      g.mode = "play"
      g.say("Tea   +40 sanity")
    }
    if (["jobs", "craft", "inside"].includes(m)) {
      let len = m === "craft" ? 12 : m === "inside" ? 3 : 18
      let d =
        { arrowleft: -Math.floor(len / 2), arrowright: Math.floor(len / 2), arrowup: -1, arrowdown: 1 }[k] ||
        0
      g.cursor = (g.cursor + len + d) % len
      if (m === "inside" && num >= 1 && num <= 3) {
        g.cursor = num - 1
        k = "enter"
      }
      if (k === "enter" || k === "e") {
        if (m === "craft") craft(g)
        else if (m === "jobs") track(g, jobs(regionAt(g.player))[g.cursor])
        else track(g, jobs(g.site.region)[g.site.kind * 3 + g.cursor])
      }
    }
  }
  function bind(g, reset) {
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      let k = e.key.toLowerCase()
      if (k.startsWith("arrow") || k === "tab" || k === " ") e.preventDefault()
      g.preview = false
      keys[k] = true
      if (!e.repeat) {
        unlock()
        press(g, k, reset)
      }
    })
    window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false))
    window.addEventListener("blur", () => {
      for (let k in keys) keys[k] = false
      if (g.mode === "play") g.mode = "pause"
    })
    function point(e) {
      let b = canvas.getBoundingClientRect()
      g.mouse = { x: ((e.clientX - b.left) * 1280) / b.width, y: ((e.clientY - b.top) * 720) / b.height }
    }
    canvas.onpointermove = point
    canvas.onpointerdown = (e) => {
      unlock()
      g.preview = false
      point(e)
      let { x, y } = g.mouse
      if (g.mode === "cover") press(g, "enter", reset)
      else if (g.mode === "map") {
        g.pin = pick(g.mouse)
        g.mode = "play"
      } else if (g.mode === "play") {
        keys.click = true
        flare(g)
      } else if (g.mode === "choice" && x > 312 && x < 968 && y > 428 && y < 537)
        press(g, y < 484 ? "1" : "2", reset)
      else if (g.mode === "inside" && y > 233 && y < 414)
        press(g, String(1 + Math.floor((y - 234) / 59)), reset)
    }
    window.onpointerup = () => (keys.click = false)
  }
  return { keys, bind }
})()
