import { defineStore } from 'pinia'
import { todayKey } from '../utils/storage'
import { useWordStore } from './words'
import { useSettingsStore } from './settings'

function emptyDay() {
  return { learn: 0, dictation: 0, correct: 0, wrong: 0, games: 0, points: 0 }
}

function shiftDate(key, deltaDays) {
  const d = new Date(key + 'T00:00:00')
  d.setDate(d.getDate() + deltaDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const useProgressStore = defineStore('progress', {
  state: () => ({
    records: {},        // wordId -> { status, correct, wrong, reviews, lastReview }
    daily: {},          // 日期 -> 当日统计
    activityDays: [],   // 有学习行为的日期（用于连续打卡）
    points: 0,          // 总积分
    badges: []          // 已获得徽章 id
  }),

  getters: {
    statusOf: (state) => (id) => state.records[id]?.status || 'new',
    recordOf: (state) => (id) => state.records[id] || null,

    stats() {
      const wordStore = useWordStore()
      const total = wordStore.total
      let mastered = 0
      let learning = 0
      Object.values(this.records).forEach((r) => {
        if (r.status === 'mastered') mastered++
        else if (r.status === 'learning') learning++
      })
      return { total, mastered, learning, fresh: Math.max(0, total - mastered - learning) }
    },

    masteredIds: (state) => Object.keys(state.records).filter((id) => state.records[id].status === 'mastered'),

    gradeStats() {
      const wordStore = useWordStore()
      return wordStore.grades.map((grade) => {
        const words = wordStore.wordsByGrade(grade)
        const mastered = words.filter((w) => this.statusOf(w.id) === 'mastered').length
        const learning = words.filter((w) => this.statusOf(w.id) === 'learning').length
        return { grade, total: words.length, mastered, learning, fresh: words.length - mastered - learning }
      })
    },

    accuracy(state) {
      let correct = 0
      let wrong = 0
      Object.values(state.records).forEach((r) => {
        correct += r.correct || 0
        wrong += r.wrong || 0
      })
      const sum = correct + wrong
      return sum ? Math.round((correct / sum) * 100) : 0
    },

    streak(state) {
      if (!state.activityDays.length) return 0
      const days = [...new Set(state.activityDays)].sort().reverse()
      const today = todayKey()
      let cursor = days[0] === today ? today : shiftDate(today, -1)
      if (cursor !== days[0]) return 0
      let count = 0
      while (days.includes(cursor)) {
        count++
        cursor = shiftDate(cursor, -1)
      }
      return count
    },

    todayStats(state) {
      return state.daily[todayKey()] || emptyDay()
    },

    weekly(state) {
      const today = todayKey()
      const result = []
      const names = ['日', '一', '二', '三', '四', '五', '六']
      for (let i = 6; i >= 0; i--) {
        const key = shiftDate(today, -i)
        const d = state.daily[key] || emptyDay()
        result.push({
          key,
          label: `周${names[new Date(key + 'T00:00:00').getDay()]}`,
          value: d.learn + d.dictation
        })
      }
      return result
    },

    level(state) {
      return Math.floor(state.points / 200) + 1
    }
  },

  actions: {
    ensureRecord(id) {
      if (!this.records[id]) {
        this.records[id] = { status: 'new', correct: 0, wrong: 0, reviews: 0, lastReview: null }
      }
      return this.records[id]
    },

    touchDay() {
      const key = todayKey()
      if (!this.daily[key]) this.daily[key] = emptyDay()
      if (!this.activityDays.includes(key)) this.activityDays.push(key)
      return this.daily[key]
    },

    markLearned(ids) {
      const day = this.touchDay()
      ids.forEach((id) => {
        const rec = this.ensureRecord(id)
        if (rec.status === 'new') {
          rec.status = 'learning'
          day.learn++
          this.points += 5
        }
      })
    },

    recordDictation(id, isCorrect) {
      const settings = useSettingsStore()
      const rec = this.ensureRecord(id)
      const day = this.touchDay()
      rec.reviews++
      rec.lastReview = Date.now()
      day.dictation++
      if (isCorrect) {
        rec.correct++
        if (rec.correct >= settings.masterThreshold) rec.status = 'mastered'
        else rec.status = 'learning'
        day.correct++
        this.points += 10
      } else {
        rec.wrong++
        rec.correct = Math.max(0, rec.correct - 1)
        rec.status = 'learning'
        day.wrong++
        this.points += 2
      }
      this.checkBadges()
    },

    addGameResult(correctCount, totalCount, points = 0) {
      const day = this.touchDay()
      day.games++
      this.points += points
      this.checkBadges()
      return { correctCount, totalCount }
    },

    checkBadges() {
      const s = this.stats
      const add = (id) => { if (!this.badges.includes(id)) this.badges.push(id) }
      if (s.mastered >= 10) add('first10')
      if (s.mastered >= 50) add('master50')
      if (s.mastered >= 100) add('master100')
      if (this.streak >= 3) add('streak3')
      if (this.streak >= 7) add('streak7')
      if (this.accuracy >= 90 && Object.keys(this.records).length >= 10) add('sharp')
      if (this.points >= 500) add('points500')
    },

    resetProgress() {
      this.records = {}
      this.daily = {}
      this.activityDays = []
      this.points = 0
      this.badges = []
    }
  }
})

export const BADGE_DEFS = [
  { id: 'first10', name: '初露锋芒', desc: '掌握 10 个单词', icon: 'star', color: '#f5a623' },
  { id: 'master50', name: '词汇达人', desc: '掌握 50 个单词', icon: 'medal', color: '#5b7cfa' },
  { id: 'master100', name: '单词王者', desc: '掌握 100 个单词', icon: 'crown', color: '#a55eea' },
  { id: 'streak3', name: '坚持不懈', desc: '连续学习 3 天', icon: 'fire', color: '#ff6b6b' },
  { id: 'streak7', name: '习惯养成', desc: '连续学习 7 天', icon: 'fire', color: '#ff9f43' },
  { id: 'sharp', name: '神枪手', desc: '默写准确率达 90%', icon: 'target', color: '#2ecc71' },
  { id: 'points500', name: '积分富豪', desc: '累计获得 500 积分', icon: 'gem', color: '#00c2d1' }
]
