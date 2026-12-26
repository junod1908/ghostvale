// Cut-paper skyline, gothic architecture and drifting banks of cloud.
const ValeScenery = (() => {
  "use strict"
  const { c, ink, gold, local, rect, oval, path, line, wash, glow, diamond } = ValePaint
  const { hash } = ValeWorldData
  function pine(x, y, s, color) {
    local(x, y, s, () => {
      path(
        "M-4 0 L-3 -33 L-40 -22 L-22 -40 L-32 -39 L-13 -65 L-27 -59 L-10 -87 L-17 -83 L0 -132 L14 -85 L9 -89 L26 -61 L13 -65 L32 -40 L25 -43 L42 -24 L4 -32 L5 0Z",
        color,
      )
    })
  }
  function tower(x, y, s, color, light = gold) {
    local(x, y, s, () => {
      rect(-21, -108, 42, 109, color)
      path("M-30 -104 L-19 -124 L-14 -123 L0 -213 L15 -123 L19 -124 L30 -104Z", color)
      rect(-1, -224, 2, 70, color)
      rect(-8, -219, 16, 2, color)
      for (let i of [-1, 0, 1]) rect(i * 10 - 2, -96, 4, 18, light)
      oval(0, -54, 11, 11, light)
      oval(0, -54, 9, 9, color)
      line([0, -62, 0, -54, 6, -52], light, 1.5)
    })
  }
  function house(x, y, s, id, col = ink, light = gold, detail = false) {
    local(x, y, s, () => {
      let n = id % 4
      if (n === 0) tower(30, -80, 1, col, light)
      if (n === 1) {
        tower(-56, -48, 0.84, col, light)
        tower(56, -48, 0.99, col, light)
      }
      rect(-76, -87, 152, 88, col)
      rect(42, -144, 14, 64, col)
      path("M-90 -81 L-53 -139 H51 L90 -81Z", col)
      if (detail) {
        path("M-90 -81 L-53 -139 H51 L90 -81Z", "#27354a", "#709299", 2)
        rect(-71, -78, 141, 78, "#182937")
        for (let i = -65; i < 76; i += 20) rect(i, -79, 3, 79, col)
        for (let y of [-80, -42, -10]) rect(-79, y, 158, 5, col)
      }
      for (let i of [-2, -1, 1, 2]) {
        for (let j of [0, 1]) {
          let wx = i * 28 - 5,
            wy = j * 36 - 70
          rect(wx, wy, 10, 19, hash(i + j * 19 + id) > 0.28 ? light : "#43616c")
          if (detail) {
            rect(wx + 4, wy, 2, 19, col)
            rect(wx, wy + 7, 10, 2, col)
            glow(wx + 5, wy + 8, 25, "#ff9042", 0.22)
          }
        }
      }
      path("M-23 0 V-99 L0 -145 L23 -99 V0Z", col)
      path("M-33 -91 L0 -155 L33 -91 L0 -135Z", detail ? "#466272" : col)
      diamond(0, -100, 10, light)
      path("M-12 0 V-39 Q0 -63 12 -39 V0", light)
      if (detail) {
        rect(-10, -36, 18, 36, "#662f20")
        glow(0, -27, 63, "#ff9424", 0.48)
        for (let i = 0; i < 3; i++)
          rect(-18 - i * 5, -5 + i * 5, 36 + i * 10, 5, ["#455360", "#33404d", ink][i])
        if (n === 3) {
          for (let i = 0; i < 4; i++)
            local(-20, -83, 1, () => {
              c.rotate((i * Math.PI) / 2 + 0.48)
              rect(0, 0, 4, 85, ink)
              rect(3, 21, 13, 64, "#96705b")
            })
        }
      }
    })
  }
  function fog(t, y, color = "#b7ffef", strength = 0.12) {
    for (let i = 0; i < 12; i++) {
      let x = ((hash(i + 37) * 1900 + t * (6 + i)) % 1900) - 300
      local(x, y + Math.sin(i * 42 + t * 0.16) * 46, 1, () => {
        c.scale(1, 0.116)
        glow(0, 0, 310, color, strength)
      })
    }
  }
  function sky(t, h, dark, offset, cover = false, dusk = false) {
    rect(
      0,
      0,
      1280,
      h + 10,
      wash(
        0,
        h,
        ...(dark
          ? ["#060f22", "#154058", "#55afad"]
          : dusk
            ? ["#243352", "#bb6972", "#ffbe7b"]
            : ["#244369", "#79b8c5", "#ffdc9e"]),
      ),
    )
    let x = cover ? 985 : 814 + Math.sin(offset * 0.0006) * 112,
      y = cover ? 230 : 111,
      r = cover ? 185 : 62
    glow(x, y, r * 2.5, "#61eddf", 0.36)
    oval(x, y, r, r, dark ? "#d6ffe6" : "#fff6d2")
    for (let i = 0; i < 100; i++) {
      let a = hash(i + 841) * 1280,
        b = hash(i + 245) * h
      if (dark) diamond(a, b, hash(i) * 2, "#d3fff4")
    }
    for (let layer = 0; layer < 3; layer++) {
      let pts = [-90, h + 10],
        f = layer === 0 ? "#25527455" : layer === 1 ? "#16365277" : "#10273dd9"
      for (let i = -1; i < 40; i++) {
        let a = i * 38 - ((offset * (0.025 + 0.023 * layer)) % 38)
        let b =
          h * (0.8 + layer * 0.078 + 0.074 * Math.sin(i * 0.52 + offset * 0.0005)) -
          hash(i + layer * 4) * h * 0.13
        pts.push(a, b)
        if (layer === 2) pine(a, b + 18, 0.12 + hash(i) * 0.51, f)
      }
      pts.push(1390, h + 10)
      line(pts, f, 1, true)
    }
    fog(t, h - 45)
    for (let i = 0; i < 8; i++)
      local((x - 321 + i * 24 + t * 5) % 1390, y + 21 + Math.sin(i * 42) * 25, hash(i) * 0.6 + 0.35, () => {
        path("M-15 -6 Q-4 -7 0 0 Q6 -10 15 -8 Q6 -6 1 5Z", ink)
      })
  }
  return { pine, tower, house, fog, sky }
})()
