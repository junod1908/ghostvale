// One vale day takes four real minutes. The moon clears sealed shortcuts.
const ValeWeather = (() => {
  "use strict"
  function climate(g) {
    let h = g.hour
    g.phase = h < 5 || h >= 20 ? "night" : h < 8 ? "dawn" : h < 17 ? "day" : "dusk"
    g.weather = ["clear", "fog", "rain", "clear", "moon", "fog", "moon", "rain"][Math.floor(g.time / 30) % 8]
    g.dark = g.phase === "night"
    g.open = g.dark || g.weather === "moon" || g.has(9)
  }
  function tick(g, dt) {
    g.time += dt
    g.hour = (g.hour + dt / 10) % 24
    g.longNight += (dt * (g.has(10) ? 0.68 : 1)) / 1200
    climate(g)
  }
  return { climate, tick }
})()
