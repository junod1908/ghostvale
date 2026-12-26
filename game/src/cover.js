// Title tableau on the banks of the black river.
const ValeCover = (() => {
  "use strict"
  const { c, ink, bone, mint, gold, local, rect, path, line, wash, glow, diamond, label } = ValePaint
  const { hash } = ValeWorldData
  const { keeper } = ValeKeeper
  const { sky, pine, house, tower, fog } = ValeScenery
  function cover(t) {
    sky(t, 474, true, 0, true)
    let shade = c.createRadialGradient(250, 108, 130, 250, 108, 577)
    shade.addColorStop(0, "#050917ac")
    shade.addColorStop(0.7, "#0509177a")
    shade.addColorStop(1, "#08172500")
    rect(0, 0, 830, 474, shade)
    for (let i = 0; i < 25; i++) {
      let x = hash(i) * 820
      house(x, 454, 0.21 + hash(80 + i) * 0.38, i, "#193648", "#f8ac61")
    }
    path("M0 422 Q189 386 350 448 L645 425 L910 368 L1080 501 H0", "#0c2336")
    house(166, 413, 0.68, 1, "#0a192a")
    tower(360, 449, 0.76, "#0a1e30")
    house(383, 453, 0.38, 2, "#0a1e30")
    for (let i = 0; i < 30; i++) pine(hash(i) * 850, 468, 0.18 + hash(i + 6) * 0.58, "#0b1d30")
    fog(t, 444, "#89ffef", 0.23)
    rect(0, 466, 1280, 254, wash(466, 708, "#3d8c93", "#163553", ink))
    for (let i = 0; i < 260; i++) {
      let y = hash(i) * 230 + 470,
        x = hash(i + 411) * 990
      rect(
        x + Math.sin(y + t) * 8,
        y,
        hash(i + 53) * 76,
        hash(i + 2) * 3,
        Math.abs(x - 335) < 27 ? "#ffd78888" : "#9affff30",
      )
    }
    path(
      "M0 435 L224 466 L105 490 L0 492 M725 438 L521 485 L723 493 L456 570 L296 593 L0 552 V720 H1280 V460",
      ink,
    )
    for (let i = 0; i < 18; i++) {
      pine(hash(i) * 105 - 34, 503, hash(41 + i) * 1.65 + 0.3, ink)
      pine(1278 - hash(i) * 132, 603, hash(i) * 3 + 0.5, ink)
    }
    local(322 + Math.sin(t * 0.35) * 14, 534, 1, () => {
      path("M-91 -28 Q-25 -3 87 -25 L56 0 H-53Z M-13 -15 L-7 -62 Q-1 -78 6 -64 L17 -18Z", ink)
      line([47, 7, -28, -99], ink, 4)
      line([-7, -48, -31, -55], ink, 6)
      rect(-33, -54, 6, 12, gold)
      glow(-30, -48, 35, "#ff9d26")
      rect(-60, 3, 128, 3, "#83ffe277")
    })
    fog(t, 558, "#44bebe", 0.105)
    ValeDeparture.lift(563, 748, 1.04, t)
    keeper(980, 844, 1.18, t, -1)
    for (let i = 0; i < 72; i++) {
      let x = 692 + hash(i) * 610,
        y = 730 - ((hash(414 + i) * 490 + t * 16) % 490)
      diamond(x, y, hash(23 + i) * 3.3, "#ffad57")
    }
    c.save()
    c.shadowBlur = 18
    c.shadowColor = ink
    label("GHOSTVALE", 53, 200, 119, bone, "left", true, 689)
    c.restore()
    label("every ghost you lay to rest takes one road home with them", 61, 239, 27, mint, "left", true, 685)
    rect(0, 665, 1280, 55, ink)
    label(
      "18 regions   ·   108 landmarks   ·   324 tasks   ·   36 ghosts   ·   144 phantom routes   ·   12 charms   ·   3 endings",
      640,
      701,
      21,
      bone,
      "center",
    )
    line([69, 92, 355, 92, 371, 92], gold, 1)
    diamond(383, 92, 7, gold)
    line([396, 92, 717, 92], gold)
    rect(65, 586, 306, 64, gold)
    rect(70, 591, 296, 54, ink)
    rect(71, 592, 294, 52, gold)
    label("ENTER THE VALE", 94, 626, 21, ink)
    path("M307 618 H340 M331 609 L340 618 L331 627", null, ink, 2)
  }
  return { cover }
})()
