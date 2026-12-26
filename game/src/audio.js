// Gesture-unlocked procedural score. Each voice goes through a group and the master compressor.
const ValeAudio = (() => {
  "use strict"
  let ctx,
    buses = {},
    noise,
    wind,
    rain,
    beat = 0,
    next = 0,
    owl = 0
  const mix = { volume: 0.7, mute: false }
  function bus(name, parent, gain) {
    let node = ctx.createGain()
    node.connect(parent)
    node.gain.value = gain
    buses[name] = node
    return node
  }
  function volume(delta = 0) {
    mix.volume = Math.max(0, Math.min(1, mix.volume + delta))
    if (ctx) buses.Master.gain.setTargetAtTime(mix.mute ? 0 : mix.volume ** 2, ctx.currentTime, 0.025)
  }
  function hiss(freq, level) {
    let src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    src.buffer = noise
    src.loop = true
    filter.type = "bandpass"
    filter.frequency.value = freq
    src.connect(filter).connect(gain).connect(buses.Ambience)
    gain.gain.value = level
    src.start()
    return gain.gain
  }
  function unlock() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume()
      return
    }
    if (!window.AudioContext) return
    ctx = new AudioContext()
    let compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -14
    compressor.connect(ctx.destination)
    let master = bus("Master", compressor, 0)
    bus("Duck", bus("Music", master, 0.52), 1)
    bus("SFX", master, 0.74)
    bus("Ambience", master, 0.5)
    volume()
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    let d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    wind = hiss(290, 0.12)
    rain = hiss(3200, 0)
  }
  function note(group, hz, duration, level, type = "sine", slide = 1, delay = 0, attack = 0.012) {
    let src = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + delay
    src.type = type
    src.frequency.setValueAtTime(hz, t)
    src.frequency.exponentialRampToValueAtTime(hz * slide, t + duration)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(level, t + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    src.connect(gain).connect(buses[group])
    src.start(t)
    src.stop(t + duration + 0.02)
  }
  function sound(name) {
    if (!ctx) return
    let k = 0.94 + Math.random() * 0.12
    let [hz, dur, level, slide] = {
      step: [94, 0.12, 0.19, 0.32],
      flare: [211, 0.62, 0.28, 4],
      hit: [126, 0.34, 0.36, 0.2],
      bell: [627, 1, 0.2, 0.995],
      ghost: [886, 1.4, 0.13, 0.84],
      release: [246, 2.4, 0.19, 3.5],
      success: [392, 1.6, 0.21, 1],
    }[name]
    note("SFX", hz * k, dur, level / k, "triangle", slide)
    if (name === "success" || name === "ghost" || name === "bell") {
      note("SFX", hz * k * 1.5, dur, 0.12, "sine", 1, 0.14)
      note("SFX", hz * k * 2, dur, 0.09, "sine", 1, 0.31)
    }
    if (["hit", "ghost", "success", "release"].includes(name)) {
      let a = buses.Duck.gain,
        t = ctx.currentTime
      a.cancelScheduledValues(t)
      a.setTargetAtTime(0.23, t, 0.03)
      a.setTargetAtTime(1, t + 0.39, 0.32)
    }
  }
  function score(g) {
    if (!ctx) return
    let t = ctx.currentTime
    if (t < next - 0.08) return
    if (next < t) next = t
    wind.setTargetAtTime(0.16 + 0.08 * Math.sin(t * 0.4), t, 0.5)
    rain.setTargetAtTime(g.weather === "rain" ? 0.23 : 0, t, 0.45)
    if (g.dark || g.mode === "cover") {
      if (beat % 3 === 0) {
        note("Duck", 73.42, 4, 0.34, "sine", 1.01, next - t, 0.6)
        note("Duck", 110.3, 3, 0.15, "triangle", 0.99, next - t, 0.4)
      }
      if (t > owl) {
        note("Ambience", 426, 0.61, 0.19, "sine", 0.76)
        note("Ambience", 393, 0.92, 0.14, "sine", 0.83, 0.68)
        owl = t + 13 + Math.random() * 9
      }
    } else {
      let base = [146.83, 174.61, 130.81, 110][Math.floor(beat / 6) % 4]
      let n = base * [1, 3, 4, 2, 5, 3][beat % 6]
      note("Duck", n, 1.63, 0.16, "sine", 1, next - t)
      note("Duck", n * 2.01, 0.42, 0.05, "sine", 1, next - t)
    }
    next += 0.46
    beat++
  }
  return { mix, volume, unlock, sound, score }
})()
