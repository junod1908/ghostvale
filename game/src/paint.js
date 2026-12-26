// Canvas vocabulary. Figures use a ground pivot and a local coordinate system.
const ValePaint = (() => {
  "use strict"
  const canvas = document.querySelector("canvas"),
    c = canvas.getContext("2d")
  const ink = "#070f1d",
    bone = "#fff1d1",
    gold = "#ffbf62",
    mint = "#83ffe2",
    rose = "#ff6880"
  function local(x, y, s, draw, flip = 1) {
    c.save()
    c.translate(x, y)
    c.scale(s * flip, s)
    draw()
    c.restore()
  }
  function rect(x, y, w, h, f) {
    c.fillStyle = f
    c.fillRect(x, y, w, h)
  }
  function oval(x, y, w, h, f) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fillStyle = f
    c.fill()
  }
  function path(d, f, stroke, w = 1) {
    let p = new Path2D(d)
    if (f) {
      c.fillStyle = f
      c.fill(p)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = w
      c.stroke(p)
    }
  }
  function line(points, f, w = 1, fill = false) {
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    if (fill) {
      c.fillStyle = f
      c.fill()
    } else {
      c.strokeStyle = f
      c.lineWidth = w
      c.stroke()
    }
  }
  function wash(y, end, ...colors) {
    let gr = c.createLinearGradient(0, y, 0, end)
    colors.forEach((v, i) => gr.addColorStop(i / (colors.length - 1), v))
    return gr
  }
  function glow(x, y, r, color, strength = 1) {
    let gr = c.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, color)
    gr.addColorStop(1, color + "00")
    c.save()
    c.globalAlpha *= strength
    c.globalCompositeOperation = "lighter"
    rect(x - r, y - r, r * 2, r * 2, gr)
    c.restore()
  }
  function label(str, x, y, size, color = bone, align = "left", serif = false, max = 1240) {
    c.fillStyle = color
    c.textAlign = align
    c.font = (serif ? "bold " : "600 ") + size + "px " + (serif ? "Georgia,serif" : "Arial,sans-serif")
    c.fillText(str, x, y, max)
  }
  function diamond(x, y, r, f) {
    line([x, y - r, x + r * 0.7, y, x, y + r, x - r * 0.7, y], f, 1, true)
  }
  return { canvas, ink, local, rect, oval, path, line, wash, glow, label, diamond, c, bone, gold, mint, rose }
})()
