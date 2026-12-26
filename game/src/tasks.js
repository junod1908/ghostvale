// Local jobs, their spatial objectives, and the choice bound to each bell.
const ValeTasks = (() => {
  "use strict"
  const { tasks, landmarks, lanterns, regionAt, distance, endings } = ValeWorldData
  const { spawn, burst } = ValeCombat
  const jobs = (r) => tasks.slice(r * 18, r * 18 + 18)
  // Each completed job can call its owner to the bell, newest first.
  function candidate(g, r) {
    for (let id of Array.from(g.done).reverse()) {
      let t = tasks[id]
      if (t.region === r && !g.judged.has(t.owner)) return g.npcs[t.owner]
    }
  }
  const earned = (g, r) => !!candidate(g, r)
  function objective(g) {
    let a = g.active
    if (!a) {
      let loc = regionAt(g.player)
      if (earned(g, loc)) return { spot: lanterns[loc], verb: "Judge " + candidate(g, loc).name }
      let near = lanterns
        .filter((l) => !g.lanterns.has(l.region))
        .sort((x, y) => distance(g.player, x) - distance(g.player, y))
      let r = g.lanterns.has(loc) ? (near[0]?.region ?? loc) : loc
      if (earned(g, r)) return { spot: lanterns[r], verb: "Relight" }
      return { spot: landmarks[jobs(r)[3].origin], verb: "Visit" }
    }
    let { job: t, stage: s } = a
    let spot = landmarks[s === 1 ? t.target : t.origin]
    if (s === 2) return { spot, verb: "Return " + t.item }
    if (!s) return { spot, verb: "Begin " + t.type }
    switch (t.type) {
      case "Recover":
        return { spot, verb: "Find the " + t.item }
      case "Deliver":
        return { spot, verb: "Deliver " + t.item }
      case "Ward":
        return { spot, verb: "Hold ground  " + Math.ceil(a.left) + "s" }
      case "Remember":
        return { spot, verb: "Listen  " + Math.ceil(a.left) + "s" }
      case "Pursue":
        return { spot, verb: a.foe?.hp > 0 ? "F  Defeat wraith" : a.foe ? "Seal the rift" : "Hunt" }
      case "Escort":
        return { spot, verb: distance(g.player, a.soul) > 220 ? "Wait for soul" : "Guide soul" }
    }
  }
  function track(g, job) {
    if (g.done.has(job.id)) return
    if (g.active?.foe) g.enemies = g.enemies.filter((w) => w !== g.active.foe)
    g.active = { job, stage: 0, left: job.type === "Ward" ? 7 : 4 }
    g.pin = null
    g.mode = "play"
    if (distance(g.player, landmarks[job.origin]) < 125) begin(g)
    else g.say(job.type + "  ·  " + job.item + "  /  Reach the start and press E")
  }
  function begin(g) {
    let a = g.active
    a.stage = 1
    a.soul = { x: g.player.x, y: g.player.y }
    g.sound("ghost")
    g.say(g.npcs[a.job.owner].name + "  ·  " + a.job.type + " the memory of the " + a.job.item)
  }
  function progress(g, dt) {
    let a = g.active
    if (!a?.stage) return
    let p = g.player,
      { spot } = objective(g),
      d = distance(spot, p)
    if (a.job.type === "Ward" && a.left < 3.5 && !a.second) {
      a.second = true
      if (a.foe?.hp <= 0) a.foe = spawn(g, { x: spot.x - 145, y: spot.y }, true)
    }
    if (a.job.type === "Escort") {
      let s = a.soul,
        k = Math.min(1, (dt * 160) / (distance(s, p) || 1))
      s.x += (p.x - s.x) * k
      s.y += (p.y - s.y) * k
    }
    if (d < 280 && !a.foe && ["Pursue", "Ward"].includes(a.job.type)) {
      a.foe = spawn(g, { x: spot.x + 80, y: spot.y - 80 }, true)
    }
    if (d < 125 && (a.job.type !== "Remember" || Math.hypot(p.vx, p.vy) < 20))
      a.left = Math.max(0, a.left - dt)
  }
  function complete(g) {
    let a = g.active,
      t = a.job
    if (["Ward", "Remember"].includes(t.type) && a.left > 0)
      return g.say(t.type === "Ward" ? "Stay here and use F" : "Stand still and listen")
    if (a.foe?.hp > 0 || (!a.foe && ["Ward", "Pursue"].includes(t.type)))
      return g.say("Hold F to scatter the wraith")
    if (t.type === "Escort" && distance(a.soul, landmarks[t.target]) > 140)
      return g.say("Wait here for the wandering soul")
    if (t.type === "Recover" && a.stage === 1) {
      a.stage = 2
      g.sound("bell")
      burst(g, g.player, "#ffbf62")
      return g.say("Found the " + t.item + "  ·  Bring it back")
    }
    g.done.add(t.id)
    g.tasksDone = g.done.size
    g.active = null
    let reward = g.has(8) ? 5 : 3
    g.ash += reward
    g.heal(10)
    g.sound("success")
    burst(g, g.player, "#78ffe4", 30)
    g.say(t.type + " complete   +" + reward + " ash   ·   +10 sanity")
  }
  function nearby(g) {
    let p = g.player,
      { spot } = objective(g)
    if (distance(p, spot) < 125) return spot
    let list = [...landmarks, ...g.npcs.filter((n) => !g.judged.has(n.id))].filter(
      (n) => distance(p, n) < (n.job ? 68 : 125),
    )
    return list.sort((a, b) => distance(p, a) - distance(p, b))[0]
  }
  function interact(g) {
    let n = nearby(g)
    if (!n) return g.say("Follow the gold diamond   ·   M Atlas")
    g.pin = null
    if (n === objective(g).spot && g.active) return g.active.stage ? complete(g) : begin(g)
    g.site = n
    g.sound("ghost")
    if (n.job) g.mode = "talk"
    else if (!n.kind && earned(g, n.region)) g.mode = "choice"
    else {
      g.mode = "inside"
      g.cursor = 0
    }
  }
  function choose(g, mercy) {
    let n = g.site,
      ghost = candidate(g, n.region)
    if (g.mode !== "choice" || !ghost) return
    g.pin = null
    g.choices.push(mercy ? "mercy" : "banish")
    g.lanterns.add(n.region)
    g.mercy += +mercy
    ValeRoads.resolve(g, ghost, mercy)
    burst(g, n, "#ffd887", 48)
    g.mode = "play"
    if (g.sanity <= 0) return (g.mode = "lose")
    if (g.lanterns.size === 18 && !g.ending) {
      g.mode = "win"
      g.ending = endings[g.mercy >= 12 ? 2 : g.mercy >= 7 ? 1 : 0]
    }
  }
  return { jobs, candidate, earned, objective, track, progress, nearby, interact, choose }
})()
