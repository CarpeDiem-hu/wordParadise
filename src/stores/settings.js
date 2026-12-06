import { defineStore } from 'pinia'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    // 发音配置
    rate: 0.85,          // 语速 0.4 - 1.5
    pitch: 1,            // 音调 0.5 - 1.5
    volume: 1,           // 音量 0 - 1
    accent: 'en-US',     // 口音：en-US / en-GB / en-AU / en-CA
    voiceURI: '',        // 指定系统语音，空字符串为自动匹配
    autoPlay: true,      // 学习卡片自动发音
    // 学习偏好
    dailyGoal: 20,       // 每日目标词数
    masterThreshold: 3,  // 默写正确几次算掌握
    selectedGrade: 3     // 当前学习年级
  }),
  actions: {
    setGrade(grade) {
      this.selectedGrade = Number(grade)
    },
    setRate(rate) {
      this.rate = Math.min(1.5, Math.max(0.4, Number(rate)))
    },
    setPitch(pitch) {
      this.pitch = Math.min(1.5, Math.max(0.5, Number(pitch)))
    },
    setVolume(volume) {
      this.volume = Math.min(1, Math.max(0, Number(volume)))
    },
    setAccent(lang) {
      this.accent = lang
      // 换口音时取消指定语音，避免与新口音冲突
      this.voiceURI = ''
    },
    resetSpeech() {
      this.rate = 0.85
      this.pitch = 1
      this.volume = 1
      this.accent = 'en-US'
      this.voiceURI = ''
      this.autoPlay = true
    }
  }
})
