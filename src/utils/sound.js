// 轻量音效工具：Web Audio API 合成，无需音频文件，无外部请求

let ctx = null

function audioCtx() {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone(freq, delay, dur, type = 'sine', peak = 0.12) {
  const ac = audioCtx()
  if (!ac) return
  const t0 = ac.currentTime + delay
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0, t0)
  gain.gain.linearRampToValueAtTime(peak, t0 + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(gain).connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

// 答对：明亮的上升三音（C5-E5-G5 琶音）
export function playCorrect() {
  tone(523.25, 0, 0.14, 'triangle', 0.14)
  tone(659.25, 0.09, 0.14, 'triangle', 0.14)
  tone(783.99, 0.18, 0.24, 'triangle', 0.15)
}

// 答错：低沉闷响的两音下滑
export function playWrong() {
  tone(233.08, 0, 0.2, 'sawtooth', 0.08)
  tone(174.61, 0.14, 0.3, 'sawtooth', 0.08)
}

export function vibrate(pattern) {
  try { navigator.vibrate?.(pattern) } catch { /* 不支持则忽略 */ }
}

// 统一反馈：音效 + 震动
export function feedbackFx(correct) {
  if (correct) {
    playCorrect()
    vibrate(35)
  } else {
    playWrong()
    vibrate([90, 50, 90])
  }
}
