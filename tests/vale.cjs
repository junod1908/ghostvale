// Offline checks for the atlas, transport boundaries, all objectives and ending branches.
const assert = require("node:assert/strict")
const fs = require("node:fs")
const vm = require("node:vm")
const atlas = require("../game/src/world-data.js")
const { landmarks, tasks, routes, npcs, types } = atlas
const context = vm.createContext({ ValeWorldData: atlas })
for (let name of ["roads", "combat", "tasks", "player", "weather"]) {
  vm.runInContext(fs.readFileSync(require.resolve("../game/src/" + name + ".js"), "utf8"), context)
}
const { track, progress, interact, choose, objective } = vm.runInContext("ValeTasks", context)
const { combat, flare } = vm.runInContext("ValeCombat", context)
const { move, ride, river, bank, wet, road } = vm.runInContext("ValePlayer", context)
const { climate } = vm.runInContext("ValeWeather", context)
const roads = vm.runInContext("ValeRoads", context)
for (const [key, n] of Object.entries({
  regions: 18,
  landmarks: 108,
  tasks: 324,
  routes: 144,
  npcs: 36,
  lanterns: 18,
  vehicles: 4,
  charms: 12,
  endings: 3,
})) {
  assert.equal(atlas[key].length, n, key)
}
for (let k of types) assert.equal(tasks.filter((t) => t.type === k).length, 54)
assert.equal(new Set(landmarks.map((l) => l.name)).size, 108)
assert.equal(new Set(routes.map((r) => [r.a.id, r.b.id].sort().join("-"))).size, 144)
for (let n of npcs) for (let h of ["dawn", "day", "dusk", "night"]) assert(landmarks[n.routine[h]])
const ferry = {
  transport() {},
  player: { vehicle: 0, x: 1000, y: 1200, vx: 0, vy: 0, stride: 0 },
  camera: { x: 0, y: 0, zoom: 1 },
  hour: 12,
  time: 0,
  sound() {},
  say() {},
  has: () => false,
}
roads.reset(ferry)
ferry.longNight = 0
ferry.sanity = 100
ride(ferry, 4)
assert.equal(ferry.player.vehicle, 0)
ferry.player.x = river(1200) - bank(1200) - 10
ride(ferry, 4)
assert.equal(ferry.player.vehicle, 4)
for (let i = 0; i < 100; i++) move(ferry, { d: true }, 1 / 60)
assert(wet(ferry.player))
ride(ferry, 0)
assert(!wet(ferry.player))
const edge = routes.find((e) => e.moon)
const mid = { x: (edge.a.x + edge.b.x) / 2, y: (edge.a.y + edge.b.y) / 2 }
climate(ferry)
assert.equal(road(mid, ferry), "sealed")
ferry.hour = 23
climate(ferry)
assert.equal(road(mid, ferry), "road")
for (let amount of [0, 8, 18]) {
  let g = {
    npcs,
    player: {},
    enemies: [],
    particles: [],
    done: new Set(),
    lanterns: new Set(),
    choices: [],
    mercy: 0,
    ash: 0,
    sound() {},
    say() {},
    heal() {},
    has: () => false,
    time: 0,
    cool: 0,
    hurt: 0,
    sanity: 100,
  }
  roads.reset(g)
  for (let t of tasks) {
    let go = (n) => Object.assign(g.player, { x: n.x, y: n.y, vx: 0, vy: 0 })
    go(landmarks[t.origin])
    track(g, t)
    for (let i = 0; i < 2 && g.active; i++) {
      go(objective(g).spot)
      for (let j = 0; j < 360; j++) {
        progress(g, 1 / 30)
        combat(g, 1 / 30)
        if (g.enemies.length) flare(g)
      }
      interact(g)
    }
    assert(g.done.has(t.id), JSON.stringify(t))
    if (t.id % 18 === 17) {
      go(landmarks[t.region * 6])
      interact(g)
      assert.equal(g.mode, "choice")
      choose(g, t.region < amount)
    }
  }
  assert.equal(g.mode, "win")
  assert.equal(g.ending, atlas.endings[[0, 8, 18].indexOf(amount)])
  console.log(g.tasksDone, "jobs", g.lanterns.size, "lanterns", g.ending[0])
}
let visited = new Set([0])
for (let i = 0; i < 108; i++)
  for (let { a, b, moon } of routes)
    if (!moon && (visited.has(a.id) || visited.has(b.id))) {
      visited.add(a.id)
      visited.add(b.id)
    }
console.log("reachable", visited.size)
assert.equal(visited.size, 108)

// Exercise the same judgment and route predicate used by the live atlas.
assert.equal(new Set(npcs.map((n) => n.route)).size, 36)
assert.equal(new Set(routes.map((e) => e.name)).size, 144)
function trial() {
  let g = {
    ...ferry,
    npcs,
    player: { vehicle: 0, vx: 0, vy: 0, stride: 0 },
    sanity: 80,
    longNight: 0,
    choices: [],
    mercy: 0,
    particles: [],
    done: new Set(),
    lanterns: new Set(),
    heal(n) {
      this.sanity = Math.min(100, this.sanity + n)
    },
    say(s) {
      this.message = s
    },
  }
  roads.reset(g)
  return g
}
function judge(g, n, mercy) {
  g.done.add(tasks.find((t) => t.owner === n.id).id)
  let bell = atlas.lanterns[n.region]
  Object.assign(g.player, { x: bell.x, y: bell.y })
  interact(g)
  assert.equal(g.mode, "choice")
  choose(g, mercy)
}
let mara = npcs[16],
  bridge = routes[mara.route]
let spared = trial()
assert.equal(roads.remaining(spared), 144)
judge(spared, mara, true)
assert.equal(roads.remaining(spared), 143)
assert.deepEqual(
  routes.filter((e) => roads.closed(spared, e)),
  [bridge],
)
assert(spared.message.includes(mara.name) && spared.message.includes(bridge.name))
assert.equal(road(roads.point(bridge, 0.5), spared), "severed")
let banished = trial()
judge(banished, mara, false)
assert.equal(roads.remaining(banished), 144)
assert.equal(road(roads.point(bridge, 0.5), banished), "road")
assert.equal(banished.pressure, 1)
assert.equal(banished.sanity, 75)
for (let vehicle of [0, 1, 2, 3, 4]) {
  let g = trial()
  judge(g, mara, true)
  Object.assign(g.player, roads.point(bridge, 0.15))
  ride(g, vehicle)
  assert.equal(g.player.vehicle, vehicle)
  for (let i = 0; i < 180; i++) {
    // Follow the diagonal deck with the actual keyboard controller.
    let p = g.player,
      u = (p.x - bridge.a.x) / (bridge.b.x - bridge.a.x)
    if (u >= 0.9) break
    move(g, { d: true, s: p.y < roads.point(bridge, u).y }, 1 / 60)
  }
  if (vehicle < 3) assert(g.player.x <= roads.point(bridge, 0.22).x)
  else {
    assert(g.player.x >= roads.point(bridge, 0.9).x)
    assert(g.sanity < 100 && g.longNight > 0)
  }
}
let all = trial()
for (let n of npcs) {
  judge(all, n, true)
  assert.equal(roads.remaining(all), 143 - n.id)
  assert.equal(road(roads.point(routes[n.route], 0.5), all), "severed")
}
console.log(
  "18 regions, 108 landmarks, 324 tasks, 36 ghosts, 144 routes, 12 charms, 3 endings, 4 vehicles + foot, 18 lanterns",
)
console.log(
  "Mercy 144 → 143, banish 144, all freed",
  roads.remaining(all),
  "roads. Ferry and balloon crossed.",
)
