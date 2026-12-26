// Field instruments, candlelit interiors and modal screens.
const ValeHud = (() => {
  "use strict"
  const { c, ink, bone, gold, mint, rose, local, rect, path, wash, diamond, label } = ValePaint
  const { regions, landmarks, regionAt, distance, charms, memories } = ValeWorldData
  const { objective, nearby, jobs } = ValeTasks
  const { lamp } = ValeKeeper
  const { spirit } = ValeFigures
  const { mix } = ValeAudio
  const center = (str, y, size = 22, col = bone, serif = false) =>
    label(str, 640, y, size, col, "center", serif)
  function panel(x, y, w, h) {
    rect(x, y, w, h, "#071321ec")
    rect(x, y, 3, h, gold)
  }
  function hud(g) {
    let p = g.player,
      n = nearby(g),
      { spot, verb } = objective(g)
    if (g.pin) {
      spot = g.pin
      verb = "Pinned"
    }
    rect(0, 0, 1280, 108, wash(0, 108, "#040b18fa", "#040b1800"))
    diamond(44, 42, 12, gold)
    label(
      verb + "  ·  " + spot.name + "   " + Math.round(distance(spot, p) / 5) + " m",
      68,
      50,
      22,
      bone,
      "left",
      false,
      630,
    )
    let roads = g.roadsRemaining
    let change = g.departure && g.time - g.departure.start < 4 ? roads + 1 + " → " : ""
    label(
      "Lanterns " + g.lanterns.size + "/18   ·   Roads remaining " + change + roads,
      1244,
      50,
      22,
      gold,
      "right",
    )
    let hint = g.toast
      ? g.message
      : n
        ? "E   " + (n.job ? "Talk to " : "") + n.name
        : g.enemies.length
          ? "Hold F to flare   ·   Sanity " + Math.ceil(g.sanity)
          : g.transport() + "    ·    M Atlas    ·    H Guide"
    if (!g.toast && g.longNight > 0.85) hint += "   ·   Long Night " + Math.floor(g.longNight * 100) + "%"
    if (!g.toast && !g.enemies.length && g.sanity < 40) hint += "   ·   Sanity " + Math.ceil(g.sanity)
    rect(0, 600, 1280, 120, wash(600, 720, "#040b1800", "#040b18fa"))
    center(hint, 675, g.toast ? 26 : 21, g.toast ? mint : bone)
  }
  function interior(g, t) {
    let n = g.site
    rect(0, 0, 1280, 720, wash(0, 720, "#060b16", "#513332", ink))
    for (let a of [174, 1106]) {
      local(a, 0, 1, () => {
        path("M-96 485 V180 Q0 -25 96 180 V485Z", wash(100, 480, "#114562", "#8cdac9"), ink, 12)
        rect(-7, 85, 14, 410, ink)
        rect(-95, 245, 190, 12, ink)
        rect(-95, 368, 190, 12, ink)
        rect(-126, 478, 252, 18, ink)
        rect(-149, 564, 298, 140, "#100d18")
        lamp(0, 520, 0.94, t)
      })
    }
    if (g.mode === "inside") spirit(180, 465, 2.3, t, false, n.id)
    if (g.mode === "talk" || g.mode === "choice")
      spirit(1107, 460, 2.5, t, false, g.mode === "choice" ? ValeTasks.candidate(g, n.region).id : n.id)
    panel(312, 86, 656, 548)
    center(n.name, 162, 44, bone, true)
    if (g.mode === "inside") {
      center("HOUSE OF MEMORY    /    " + g.ash + " ASH", 204, 17, gold)
      let list = jobs(n.region).filter((a) => a.origin === n.id)
      list.forEach((a, i) => {
        let y = 270 + i * 59
        if (i === g.cursor) rect(359, y - 32, 566, 47, "#285054")
        label(
          i + 1 + "   " + a.type + "  ·  " + g.npcs[a.owner].name,
          380,
          y,
          21,
          g.done.has(a.id) ? mint : gold,
        )
        label(g.done.has(a.id) ? "Complete" : landmarks[a.target].name, 898, y, 21, bone, "right")
      })
      center("1 – 3   Take a job   ·   Replaces current job", 449, 18)
      center(
        "B   Buy calming tea   /   2 ash for 40 sanity",
        511,
        20,
        g.ash >= 2 && g.sanity < 100 ? mint : "#94a7ac",
      )
      center("Sanity  " + Math.ceil(g.sanity) + " / 100", 545, 17)
      center("Esc   Leave", 585)
    } else if (g.mode === "choice") {
      let ghost = ValeTasks.candidate(g, n.region)
      center(ghost.name + "   ·   " + ghost.job, 210, 24, gold)
      center("“" + ghost.personality + "”", 255, 20)
      center(memories[n.region], 298, 18)
      center(ValeWorldData.routes[ghost.route].name, 366, 28, bone, true)
      center("A lost road costs sanity and time to cross by balloon or ferry.", 400, 17)
      center("1   Mercy   ·   Lose this road   ·   +30 sanity", 461, 23, mint)
      center("2   Banish   ·   Keep road   ·   −5 sanity, faster hunts", 515, 22, rose)
      center(
        "Sanity " +
          Math.ceil(g.sanity) +
          "    ·    " +
          (g.lanterns.has(n.region) ? "Lantern lit" : "Either choice lights the lantern") +
          "    ·    Esc to wait",
        584,
        18,
      )
    } else {
      center(n.job + "   /   " + regions[n.region].name, 216, 22, mint)
      center("“" + n.personality + "”", 283, 21)
      Object.entries(n.routine).forEach(([key, id], i) => {
        label(key.toUpperCase(), 425, 355 + i * 43, 19, key === g.phase ? gold : mint)
        label(landmarks[id].name, 840, 355 + i * 43, 22, bone, "right")
      })
      center(ValeWorldData.routes[n.route].name, 529, 19, mint)
      center("E   Track my next job     /     Esc   Leave", 577, 19, gold)
    }
  }
  function modal(g, t) {
    let m = g.mode
    if (["inside", "talk", "choice"].includes(m)) return interior(g, t)
    rect(0, 0, 1280, 720, "#060e1ae8")
    if (m === "craft" || m === "jobs") {
      let craft = m === "craft",
        list = craft ? charms : jobs(regionAt(g.player))
      center(
        craft ? "Charm workshop" : regions[regionAt(g.player)].name + "  /  Local jobs",
        82,
        42,
        bone,
        true,
      )
      center(
        craft
          ? g.ash + " ash    ·    " + g.equipped.length + " bound   /   3 active, 6 in hearse"
          : g.done.size + " / 324 complete    ·    Each job calls its ghost to the bell",
        128,
        20,
        mint,
      )
      list.forEach((a, i) => {
        let x = 96 + Math.floor(i / (list.length / 2)) * 556,
          y = 191 + (i % (list.length / 2)) * (craft ? 72 : 49)
        if (i === g.cursor) rect(x - 13, y - 28, 533, craft ? 63 : 42, "#275056")
        if (craft) {
          label(a.name, x, y, 22, gold)
          label(a.effect, x, y + 24, 17, bone)
          label(
            g.has(i)
              ? "Active"
              : g.equipped.includes(i)
                ? "Stowed"
                : g.owned.has(i)
                  ? "Equip"
                  : a.cost + " ash",
            x + 492,
            y,
            18,
            mint,
            "right",
          )
        } else {
          label(g.done.has(a.id) ? "✓ Done" : a.type, x, y, 18, gold)
          label(
            landmarks[a.origin].name + "  →  " + landmarks[a.target].name,
            x + 118,
            y,
            18,
            bone,
            "left",
            376,
          )
        }
      })
      center(
        "Arrows   Select     /     Enter   " +
          (craft ? "Craft or toggle" : "Replace tracked job") +
          "     /     Esc   Return",
        668,
        18,
      )
      return
    }
    if (m === "help" || m === "pause") {
      center(m === "help" ? "Keeper’s field guide" : "Time stands still", 105, 48, bone, true)
      let rows = [
        ["WASD   /   Arrows", "Move through the vale. North is up."],
        ["E   /   T   /   J", "Interact   /   Talk to ghost   /   Local jobs"],
        ["F   /   Click", "Hold to flare against nearby wraiths"],
        ["M   /   C", "Atlas & waypoint  /  Craft charms from ash"],
        ["Tab   /   0 – 4", "Walk, hearse, bike, balloon, ferry"],
        ["U   /   −   +", "Sound   " + (mix.mute ? "muted" : Math.round(mix.volume * 100) + "%")],
        ["R   /   Esc", "Reduced motion " + (g.reduced ? "on" : "off") + "   /   Back or pause"],
      ]
      rows.forEach(([k, v], i) => {
        label(k, 236, 195 + i * 51, 21, gold)
        label(v, 496, 195 + i * 51, 21, bone)
      })
      center(
        "Finish a ghost’s job. At the lantern, mercy takes a road and banishment speeds the hunt.",
        562,
        21,
        mint,
      )
      center(
        "3   Fly anywhere    /    4   Ferry on rivers or lost roads    ·    Both spend sanity and time",
        602,
        20,
      )
      center(
        regions[regionAt(g.player)].name +
          "   ·   " +
          g.phase +
          "   ·   Sanity " +
          Math.ceil(g.sanity) +
          "   ·   Long Night " +
          Math.floor(g.longNight * 100) +
          "%   ·   " +
          g.pressure +
          " banished",
        652,
        19,
        gold,
      )
      return
    }
    center(m === "win" ? g.ending[0] : "The Long Night", 284, 66, bone, true)
    center(
      m === "win"
        ? g.ending[1]
        : g.sanity <= 0
          ? "Your footsteps join the routines of the dead."
          : "The last living flame goes out.",
      361,
      22,
      mint,
    )
    center(g.lanterns.size + " lanterns   /   " + g.mercy + " spared   /   " + g.tasksDone + " memories", 439)
    if (m === "win") center("E   Return to the vale", 503, 21, mint)
    center("Enter   Begin again", 555, 24, gold)
  }
  return { hud, modal }
})()
