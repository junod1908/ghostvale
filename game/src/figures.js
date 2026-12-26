// Spirits and the Keeper’s four conveyances.
const ValeFigures = (() => {
  "use strict"
  const { c, ink, bone, gold, mint, rose, local, rect, oval, path, line, wash, glow, diamond } = ValePaint
  const { keeper, lamp } = ValeKeeper
  function spirit(x, y, s, t, bad = false, id = 0) {
    local(x, y + Math.sin(t * 3 + id) * 6 * s, s, () => {
      let light = bad ? rose : mint
      glow(0, -46, 74, light, 0.26)
      path(
        "M-4 -97 Q24 -95 23 -61 L40 -29 L21 -41 Q17 -12 40 -4 L9 -10 L2 0 L-5 -13 L-33 -7 L-19 -45 L-42 -21 L-26 -65Z",
        bad ? "#27102a" : wash(-90, 0, "#cbffef", "#60dacc", "#51ffeb14"),
        light,
        2,
      )
      oval(-2, -72, 15, 18, bad ? ink : "#125565")
      for (let a of [-1, 1]) {
        oval(a * 6 - 2, -73, 2.6, 4, light)
        if (bad) path("M" + a * 12 + " -92 l" + a * 22 + " -22 l" + -a * 6 + " 46Z", "#421337", rose)
      }
      if (!bad) {
        if (id % 2 === 0) {
          rect(-27, -90, 54, 6, "#288586")
          rect(-16, -104, 31, 16, mint)
        }
        path("M-16 -53 L0 -41 L16 -53 L0 -23Z", "#268f91")
      }
      diamond(0, -44, 6, bone)
    })
  }
  function transport(p, x, y, s, t) {
    let v = p.vehicle
    if (!v) return keeper(x, y, 0.197 * s, t, p.face, p.stride)
    local(
      x,
      y,
      s,
      () => {
        if (v === 3) {
          for (let i of [-1, 1]) line([i * 25, -20, i * 76, -162], gold, 2)
          oval(0, -197, 101, 117, ink)
          for (let r of [94, 69, 37]) oval(0, -201, r, 106, r === 69 ? "#431832" : "#aa3346")
          path("M-95 -176 Q0 -84 95 -176 M-76 -132 Q0 -82 76 -132", null, gold, 4)
          diamond(0, -198, 41, gold)
          diamond(0, -198, 29, ink)
          keeper(0, -11, 0.13, t)
          rect(-31, -37, 62, 36, "#753a27")
          rect(-35, -38, 70, 7, gold)
          glow(0, -93, 66, "#ff8611")
        } else if (v === 4) {
          keeper(0, -12, 0.17, t)
          path("M-114 -60 Q0 0 114 -60 L76 0 H-75Z", ink, mint, 3)
          line([-70, -113, 58, 8], gold, 5)
          lamp(88, -64, 0.33, t)
        } else {
          let car = v === 1
          for (let i of [-1, 1]) {
            let a = i * (car ? 81 : 59)
            oval(a, -24, 28, 28, ink)
            oval(a, -24, 19, 19, mint)
            oval(a, -24, 16, 16, "#162435")
            for (let j = 0; j < 6; j++)
              local(a, -24, 1, () => {
                c.rotate(p.stride + (j * Math.PI) / 3)
                rect(-1, 0, 2, 16, "#438291")
              })
          }
          if (car) {
            path(
              "M-125 -34 V-117 H50 V-74 L117 -65 L133 -34 L109 -31 Q83 -91 53 -30 H-54 Q-81 -91 -109 -28Z",
              ink,
              "#86c2c1",
              3,
            )
            path("M-133 -116 L-124 -127 H47 L60 -116Z", "#15243b", gold, 1.4)
            for (let u of [-119, -43, 43]) {
              diamond(u, -132, 6, gold)
              rect(u - 1, -132, 2, 8, gold)
            }
            path("M-123 -33 V-114 H49 V-76 L114 -65 L121 -55 H-123Z", "#162738")
            for (let i = 0; i < 4; i++) {
              rect(-114 + i * 41, -107, 34, 43, i === 3 ? gold : "#347073")
              local(-114 + i * 41, -107, 1, () => {
                if (i === 3) {
                  path("M4 43 L8 18 L19 8 L26 17 L31 24 L24 23 L31 43Z", ink)
                  diamond(21, 19, 2, bone)
                  glow(18, 18, 27, gold, 0.3)
                } else {
                  path("M0 0 H34 Q17 15 0 0 M0 0 Q4 21 12 25 L0 43 M34 0 Q30 21 22 25 L34 43", "#a32242")
                  path("M0 0 Q17 14 34 0 M0 26 L8 23 M26 23 L34 26", null, gold, 1)
                  rect(16, 7, 1, 35, "#b0ffff66")
                }
              })
            }
            line([-122, -58, 109, -58], gold, 2)
            for (let u of [-81, 81]) {
              oval(u, -24, 5, 5, gold)
              oval(u, -24, 3, 3, ink)
              local(u, -24, 1, () => path("M-30 -4 A30 30 0 0 1 30 -4", null, gold, 1.6))
            }
            path("M-51 -47 H50 M-51 -39 H50 M5 -111 V-33 M58 -69 L106 -63", null, "#47707b", 1.5)
            for (let i = 0; i < 8; i++) rect(61 + i * 5, -54, 2, 7, "#527782")
            diamond(-45, -83, 20, ink)
            diamond(-45, -83, 16, gold)
            diamond(-45, -83, 11, ink)
            diamond(-45, -83, 6, mint)
            glow(-45, -83, 36, mint, 0.35)
            lamp(-126, -75, 0.23, t)
          } else {
            keeper(-14, -38, 0.165, t, 1)
            path("M-86 -58 L-32 -54 L8 -72 L43 -64 L11 -23 H-37Z", ink, gold, 3)
            line([58, -23, 34, -85, 18, -87], bone, 5)
            oval(11, -64, 24, 11, "#a72c39")
            rect(-86, -24, 80, 8, "#538a94")
            glow(-88, -21, 36, mint)
          }
          let a = car ? 122 : 55
          oval(a, -60, 10, 11, bone)
          glow(a, -60, 69, "#ff951a")
          path("M" + a + " -60 l260 -36 v110Z", "#ffdc7233")
        }
      },
      p.face,
    )
  }
  return { spirit, transport }
})()
