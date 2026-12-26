// The living silhouette. Brass cage, bird mask, knotted red scarf and split travelling cloak.
const ValeKeeper = (() => {
  "use strict"
  const { c, ink, bone, gold, local, oval, path, wash, glow, diamond } = ValePaint
  const { hash } = ValeWorldData
  function lamp(x, y, s, t) {
    local(x, y, s, () => {
      glow(0, 0, 190, "#ff7515", 0.62)
      glow(0, 0, 94, "#ff9e18", 0.87)
      path("M-16 -42 Q-22 -95 0 -95 Q22 -95 16 -42", null, ink, 6)
      path("M-16 -42 Q-22 -95 0 -95 Q22 -95 16 -42", null, gold, 1.4)
      path("M-29 -30 L-22 32 L22 32 L29 -30Z", wash(-32, 32, "#ed6914", "#fff899", "#ffa322"), ink, 5)
      path("M-39 -29 L-17 -48 L-15 -57 H15 L17 -48 L39 -29Z M-26 27 H26 L34 42 H-34Z", ink, "#e99d45", 2)
      path("M-13 -30 L-9 30 M13 -30 L9 30 M-31 37 H31 M-24 -39 H24", null, "#794321", 3)
      path("M0 23 Q-14 17 1 -15 Q18 17 0 23", bone)
      diamond(0, -55, 7, gold)
      glow(0, 1, 58, "#ffba28", 0.58 + 0.08 * Math.sin(t * 4))
      for (let i = 0; i < 31; i++) {
        let f = (hash(i) + t * 0.13) % 1
        diamond(Math.sin(i * 122 + f * 2) * (42 + f * 70), 52 - f * 246, hash(22 + i) * 3 + 1, "#ffcb67")
      }
    })
  }
  function keeper(x, y, s, t, face = 1, stride = 0) {
    local(
      x,
      y,
      s,
      () => {
        let step = Math.sin(stride) * 29
        for (let i of [-1, 1])
          local(
            i * (52 + step),
            0,
            1,
            () => {
              path("M-35 -158 L-25 -30 L-40 -14 L-40 0 H28 L22 -158", ink)
            },
            i,
          )
        let bob = Math.abs(Math.sin(stride)) * 9
        local(0, -bob, 1, () => {
          // The far shoulder and weathered hem
          path(
            "M-60 -450 Q42 -482 98 -409 Q160 -318 176 -235 L260 -83 L177 -118 L185 -81 L95 -113 L60 -76 L-42 -95 L-136 -67 Q-91 -188 -104 -346Z",
            wash(-434, -76, "#163244", ink, "#040913"),
            "#376075",
            3,
          )
          path(
            "M-12 -382 L-126 -68 L-44 -133 L-38 -114 L-8 -257 L17 -185 L44 -65 L31 -297 L183 -101 L74 -312Z",
            "#1a2b3a",
          )
          path("M-95 -363 L-113 -89 L-56 -278 L-77 -177 L-10 -364Z", "#493134")
          path("M-92 -421 L-155 -324 L-225 -349 L-256 -309 L-147 -245 L-53 -321Z", ink, "#d47b3e", 4)
          path("M-223 -345 L-156 -312 L-90 -401 L-127 -327 L-152 -291Z", "#ad5333")
          path(
            "M-229 -355 L-250 -372 L-279 -369 L-294 -350 L-290 -331 L-266 -323 L-241 -327Z",
            ink,
            "#ffbe61",
            3,
          )
          path("M-281 -358 L-284 -334 M-267 -360 L-270 -333 M-254 -354 L-255 -331", null, "#864532", 4)
          path("M-238 -352 L-257 -308 L-239 -297 L-220 -345Z", "#79362d", "#e29450", 3)
          lamp(-278, -252, 1, t)
          // Scarf streaming behind the hood
          let wind = Math.sin(t * 1.8) * 14
          path(
            "M46 -443 Q155 -412 215 -467 T422 -494 L328 -464 L385 -457 Q274 -469 246 -421 Q177 -350 50 -390Z",
            "#ae2344",
          )
          local(82, -414, 1, () => {
            c.rotate(wind * 0.004)
            path("M0 0 Q125 -6 159 -46 Q209 -101 350 -67 Q204 -87 166 -29 Q118 24 0 0", "#ec4354")
            path("M0 3 Q108 -13 197 67 L241 83 L181 78 L200 96 Q121 31 0 37", "#781934")
          })
          // Folded hood and a bone beak in profile
          path(
            "M-112 -521 Q-102 -603 -26 -630 Q74 -619 99 -536 L123 -470 L61 -408 L-80 -422Z",
            wash(-630, -438, "#24475b", "#101d30", ink),
            "#6abbc1",
            4,
          )
          path("M-111 -523 L-68 -596 L-16 -624 L-47 -569 L46 -598 L-13 -546 L-19 -491 L-69 -430Z", "#2d4959")
          path(
            "M-139 -520 L-77 -582 L-32 -564 Q25 -518 -21 -440 L-93 -428 L-121 -471Z",
            "#050914",
            "#a46a44",
            4,
          )
          path(
            "M-130 -517 L-62 -532 L-44 -509 L-61 -468 L-98 -440 L-104 -470 L-155 -450 L-132 -488Z",
            wash(-529, -448, "#74564b", "#e6aa64", "#ffdf96"),
          )
          path("M-155 -450 L-102 -478 L-113 -486Z", "#fff1ac")
          path("M-114 -502 L-65 -514 Q-69 -483 -98 -483Z", ink)
          oval(-89, -497, 6, 10, "#fffcca")
          glow(-88, -497, 27, "#ff7c16", 0.9)
          path("M-151 -514 Q-63 -590 -19 -526 L-34 -569 L-75 -591Z", "#152338", "#d09457", 3)
          path("M-80 -437 Q-4 -436 -17 -539 Q31 -497 -20 -431 L64 -472 L16 -412Z", "#233449")
          path("M-103 -462 Q-38 -407 99 -476 L78 -414 Q11 -371 -103 -416 L-117 -435Z", "#a6203e")
          path("M-103 -461 Q-41 -415 80 -465 Q-23 -402 -111 -446 L-96 -413 L-46 -397 L-95 -400Z", "#ff6047")
          path(
            "M-80 -407 Q36 -351 98 -426 Q132 -406 197 -271 L108 -300 L162 -227 Q8 -265 -80 -407Z",
            "#102132",
            "#376075",
            3,
          )
          path("M-74 -399 Q19 -313 146 -289 Q26 -301 -74 -399", "#c18247")
          path("M-73 -397 Q-15 -292 98 -263 Q-8 -301 -73 -397", "#77402c")
          oval(-47, -376, 22, 22, "#6c3929")
          oval(-47, -376, 16, 16, ink)
          diamond(-47, -376, 17, gold)
          diamond(-47, -376, 8, ink)
          path("M-47 -354 L-47 -311", null, gold, 2)
          diamond(-47, -311, 6, gold)
        })
      },
      -face,
    )
  }
  return { lamp, keeper }
})()
