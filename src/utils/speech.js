// 基于浏览器 Web Speech API 的朗读工具（无需后端）

let voices = []
let voicesReady = false
const voiceListeners = new Set()

// 全局发音配置，由设置页同步过来；单次调用传入的参数优先级更高
let speechConfig = {
  rate: 0.85,
  pitch: 1,
  volume: 1,
  lang: 'en-US',
  voiceURI: ''
}

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  voices = window.speechSynthesis.getVoices()
  if (voices.length) voicesReady = true
  voiceListeners.forEach((cb) => cb(voices))
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = loadVoices
}

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// 同步设置页的发音配置
export function configureSpeech(config = {}) {
  speechConfig = { ...speechConfig, ...config }
}

export function getSpeechConfig() {
  return { ...speechConfig }
}

// 系统可用语音（浏览器可能异步加载，用 subscribeVoices 订阅更新）
export function getVoices() {
  if (!voicesReady) loadVoices()
  return voices.slice()
}

export function subscribeVoices(cb) {
  voiceListeners.add(cb)
  if (voicesReady) cb(voices)
  return () => voiceListeners.delete(cb)
}

function pickVoice(lang, voiceURI) {
  if (!voicesReady) loadVoices()
  if (voiceURI) {
    const exact = voices.find((v) => v.voiceURI === voiceURI)
    if (exact) return exact
  }
  // 优先精确匹配，其次按语言前缀匹配
  let voice = voices.find((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase())
  if (!voice) {
    const prefix = lang.split('-')[0].toLowerCase()
    voice = voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
  }
  return voice
}

/**
 * 朗读文本
 * @param {string} text 要朗读的内容（单词/句子/文章）
 * @param {object} options { lang, rate, pitch, volume, voiceURI, onend, onerror }
 */
export function speak(text, options = {}) {
  if (!text || !isSpeechSupported()) return false
  const { lang, rate, pitch, volume, voiceURI, onend, onerror } = { ...speechConfig, ...options }
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(String(text))
    utterance.lang = lang
    utterance.rate = rate
    utterance.pitch = pitch
    utterance.volume = volume
    const voice = pickVoice(lang, voiceURI)
    if (voice) utterance.voice = voice
    if (onend) utterance.onend = onend
    if (onerror) utterance.onerror = onerror
    window.speechSynthesis.speak(utterance)
    return true
  } catch (e) {
    console.warn('[speech] 朗读失败', e)
    return false
  }
}

export function stopSpeak() {
  if (isSpeechSupported()) window.speechSynthesis.cancel()
}

// 逐句朗读文章（带回调）
export function speakArticle(text, options = {}, onSentence) {
  const parts = String(text)
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  let index = 0

  function next() {
    if (index >= parts.length) {
      options.onend?.()
      return
    }
    const sentence = parts[index]
    onSentence?.(sentence, index, parts.length)
    speak(sentence, {
      ...options,
      onend: () => {
        index++
        next()
      }
    })
  }
  next()
  return () => stopSpeak()
}
