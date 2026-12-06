import { defineStore } from 'pinia'
import { textbookWords } from '../data/textbook'

function newId() {
  return `w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export const useWordStore = defineStore('words', {
  state: () => ({
    words: JSON.parse(JSON.stringify(textbookWords))
  }),

  getters: {
    byId: (state) => (id) => state.words.find((w) => w.id === id),
    grades: (state) => [...new Set(state.words.map((w) => Number(w.grade)))].sort((a, b) => a - b),
    total: (state) => state.words.length,
    customCount: (state) => state.words.filter((w) => w.source !== 'textbook').length
  },

  actions: {
    addWord(data) {
      const word = {
        id: newId(),
        word: String(data.word || '').trim(),
        phonetic: String(data.phonetic || '').trim(),
        meaning: String(data.meaning || '').trim(),
        example: String(data.example || '').trim(),
        exampleCn: String(data.exampleCn || '').trim(),
        grade: Number(data.grade) || 3,
        unit: String(data.unit || '课外').trim(),
        source: data.source || 'custom',
        addedAt: Date.now()
      }
      if (!word.word || !word.meaning) return null
      this.words.unshift(word)
      return word
    },

    updateWord(id, data) {
      const index = this.words.findIndex((w) => w.id === id)
      if (index === -1) return false
      const original = this.words[index]
      this.words[index] = {
        ...original,
        ...data,
        id: original.id,
        word: String(data.word ?? original.word).trim(),
        meaning: String(data.meaning ?? original.meaning).trim(),
        grade: Number(data.grade ?? original.grade)
      }
      return true
    },

    removeWord(id) {
      this.words = this.words.filter((w) => w.id !== id)
    },

    removeWords(ids) {
      const set = new Set(ids)
      this.words = this.words.filter((w) => !set.has(w.id))
    },

    // 批量导入：list 中每项可为数组或对象
    importWords(list, defaultGrade = 3, source = 'import') {
      let count = 0
      list.forEach((item) => {
        let data
        if (Array.isArray(item)) {
          data = {
            word: item[0], phonetic: item[1], meaning: item[2],
            example: item[3], exampleCn: item[4], grade: item[5] || defaultGrade,
            unit: item[6] || '导入'
          }
        } else if (item && typeof item === 'object') {
          data = { ...item, grade: item.grade || defaultGrade }
        } else {
          return
        }
        if (!data.word || !data.meaning) return
        // 简单去重：同单词同年级视为已存在
        const exists = this.words.some(
          (w) => w.word.toLowerCase() === String(data.word).trim().toLowerCase() &&
                  Number(w.grade) === Number(data.grade || defaultGrade)
        )
        if (exists) return
        this.addWord({ ...data, source })
        count++
      })
      return count
    },

    resetToTextbook() {
      this.words = JSON.parse(JSON.stringify(textbookWords))
    },

    wordsByGrade(grade) {
      if (!grade || grade === 'all') return this.words
      return this.words.filter((w) => Number(w.grade) === Number(grade))
    }
  }
})
