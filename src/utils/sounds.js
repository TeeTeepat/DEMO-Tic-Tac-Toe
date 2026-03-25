const ctx = new (window.AudioContext || window.webkitAudioContext)()

function beep(freq, dur, type = 'sine', gain = 0.3) {
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.connect(g)
  g.connect(ctx.destination)
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(gain, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + dur)
}

export const sounds = {
  move() {
    beep(440, 0.08, 'sine', 0.2)
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => beep(f, 0.2, 'sine', 0.3), i * 100)
    })
  },
  lose() {
    [400, 350, 280].forEach((f, i) => {
      setTimeout(() => beep(f, 0.18, 'sawtooth', 0.2), i * 120)
    })
  },
  draw() {
    [330, 330].forEach((f, i) => {
      setTimeout(() => beep(f, 0.15, 'triangle', 0.2), i * 150)
    })
  },
}
