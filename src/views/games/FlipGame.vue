<script setup>
import { computed, onUnmounted, ref } from 'vue'
import GameFrame from '../../components/GameFrame.vue'
import AppIcon from '../../components/AppIcon.vue'
import { useWordStore } from '../../stores/words'
import { useProgressStore } from '../../stores/progress'
import { useSettingsStore } from '../../stores/settings'
import { GRADE_LABELS, ALL_GRADES } from '../../data/textbook'
import { speak } from '../../utils/speech'
import { feedbackFx } from '../../utils/sound'
import { load, save } from '../../utils/storage'

const wordStore = useWordStore()
const progress = useProgressStore()
const settings = useSettingsStore()

const grade = ref('all')
const pairCount = ref(6)
const status = ref('idle')
const tiles = ref([])
const flipped = ref([])
const matched = ref([])
const wrongPair = ref([])
const score = ref(0)
const combo = ref(0)
const moves = ref(0)
const seconds = ref(0)
const best = ref(load('best-flip', 0))
let timer = null

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function startGame() {
  clearInterval(timer)
  const pool = grade.value === 'all' ? wordStore.words : wordStore.wordsByGrade(grade.value)
  if (pool.length < 2) return
  const chosen = shuffle(pool).slice(0, Math.min(pairCount.value, pool.length))
  const nextTiles = []
  chosen.forEach((w, i) => {
    nextTiles.push({ key: `e-${i}`, pair: i, type: 'en', text: w.word, word: w.word })
    nextTiles.push({ key: `c-${i}`, pair: i, type: 'cn', text: w.meaning, word: w.word })
  })
  tiles.value = shuffle(nextTiles)
  flipped.value = []
  matched.value = []
  wrongPair.value = []
  score.value = 0
  combo.value = 0
  moves.value = 0
  seconds.value = 0
  status.value = 'playing'
  timer = setInterval(() => { seconds.value++ }, 1000)
}

function pick(tile) {
  if (status.value !== 'playing') return
  if (flipped.value.includes(tile.key) || matched.value.includes(tile.key)) return
  if (flipped.value.length >= 2) return
  flipped.value = [...flipped.value, tile.key]
  if (flipped.value.length === 2) {
    moves.value++
    const a = tiles.value.find((t) => t.key === flipped.value[0])
    const b = tile
    setTimeout(() => {
      if (a.pair === b.pair && a.type !== b.type) {
        combo.value++
        score.value += 100 + (combo.value - 1) * 20
        matched.value = [...matched.value, a.key, b.key]
        flipped.value = []
        speak(b.word, { rate: settings.rate })
        feedbackFx(true)
        if (matched.value.length === tiles.value.length) finish()
      } else {
        combo.value = 0
        score.value = Math.max(0, score.value - 10)
        feedbackFx(false)
        wrongPair.value = [...flipped.value]
        setTimeout(() => {
          flipped.value = []
          wrongPair.value = []
        }, 600)
      }
    }, 380)
  }
}

function finish() {
  clearInterval(timer)
  status.value = 'done'
  if (score.value > best.value) {
    best.value = score.value
    save('best-flip', score.value)
  }
  progress.addGameResult(matched.value.length / 2, tiles.value.length / 2, Math.round(score.value / 10))
}

onUnmounted(() => clearInterval(timer))

const finished = computed(() => status.value === 'done')
</script>

<template>
  <GameFrame title="记忆翻牌" subtitle="翻开卡片，找出英文和中文的配对，考验你的记忆力！" :score="score" :combo="combo" :seconds="seconds" :best="best" @restart="startGame">
    <div class="controls card">
      <div class="field"><label>单词范围</label><select v-model="grade" class="select"><option value="all">全部年级</option><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select></div>
      <div class="field"><label>配对数量</label><select v-model.number="pairCount" class="select"><option :value="4">4 对（简单）</option><option :value="6">6 对（普通）</option><option :value="8">8 对（挑战）</option></select></div>
      <button class="btn btn-green" :disabled="status === 'playing'" @click="startGame"><AppIcon name="play" :size="15" /> {{ status === 'playing' ? '游戏中…' : '开始游戏' }}</button>
      <span class="spacer"></span>
      <span class="small muted">已翻 {{ moves }} 次</span>
    </div>

    <div v-if="status === 'idle'" class="idle-card">
      <span class="idle-icon"><AppIcon name="game" :size="44" /></span>
      <h2>翻开记忆的卡片</h2>
      <p>卡片初始是背面朝上。每次翻两张，找到英文和中文的配对吧！</p>
      <button class="btn btn-green btn-lg" @click="startGame"><AppIcon name="bolt" :size="17" /> 立即开始</button>
    </div>

    <div v-else class="flip-board">
      <div v-for="tile in tiles" :key="tile.key" class="flip-cell" :class="{ flipped: flipped.includes(tile.key) || matched.includes(tile.key) }">
        <button
          class="flip-inner" :disabled="matched.includes(tile.key) || flipped.includes(tile.key)"
          @click="pick(tile)"
        >
          <span class="flip-face back"><AppIcon name="star" :size="24" fill /></span>
          <span class="flip-face front" :class="[tile.type, { wrong: wrongPair.includes(tile.key) }]">{{ tile.text }}</span>
        </button>
      </div>
    </div>

    <div v-if="finished" class="result-overlay anim-pop">
      <div class="result-box">
        <span class="result-icon"><AppIcon name="trophy" :size="42" fill /></span>
        <h2>记忆力真棒！</h2>
        <p>用 {{ moves }} 次翻牌、{{ seconds }} 秒完成全部配对，得分 {{ score }}</p>
        <div class="row" style="justify-content:center;margin-top:18px">
          <button class="btn btn-green btn-lg" @click="startGame"><AppIcon name="refresh" :size="17" /> 再玩一次</button>
          <router-link to="/games" class="btn btn-ghost btn-lg">返回游戏中心</router-link>
        </div>
      </div>
    </div>
  </GameFrame>
</template>

<style scoped>
.controls { display: flex; align-items: flex-end; gap: 12px; padding: 14px 18px; margin-bottom: 18px; flex-wrap: wrap; }
.controls .field { min-width: 160px; }
.idle-card { text-align: center; padding: 70px 20px; background: #fff; border-radius: 22px; box-shadow: var(--shadow); }
.idle-icon { width: 90px; height: 90px; border-radius: 26px; background: var(--green-soft); color: var(--green); display: grid; place-items: center; margin: 0 auto 18px; }
.idle-card h2 { margin: 0 0 6px; font-size: 21px; } .idle-card p { color: var(--muted); font-size: 13px; margin: 0 0 22px; }

.flip-board { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; perspective: 1000px; }
.flip-cell { aspect-ratio: 1.35; }
.flip-inner { width: 100%; height: 100%; position: relative; border: none; background: transparent; padding: 0; transition: transform .45s; transform-style: preserve-3d; }
.flip-cell.flipped .flip-inner { transform: rotateY(180deg); }
.flip-face { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 15px; display: flex; align-items: center; justify-content: center; padding: 10px; text-align: center; word-break: break-word; font-weight: 800; font-size: 14px; }
.flip-face.back { background: linear-gradient(135deg, var(--primary), #8aa2ff); color: rgba(255,255,255,.85); box-shadow: var(--shadow); }
.flip-face.front { transform: rotateY(180deg); border: 2px solid var(--border); }
.flip-face.front.en { background: var(--primary-soft); color: var(--primary-dark); }
.flip-face.front.cn { background: var(--orange-soft); color: #c96a0e; }
.flip-face.front.wrong { border-color: var(--red); }
.flip-inner:disabled { cursor: default; }

.result-overlay { position: fixed; inset: 0; background: rgba(28,38,70,.42); backdrop-filter: blur(4px); display: grid; place-items: center; z-index: 90; padding: 20px; }
.result-box { background: #fff; border-radius: 24px; padding: 34px; text-align: center; box-shadow: var(--shadow-lg); max-width: 430px; }
.result-icon { width: 80px; height: 80px; border-radius: 24px; background: var(--green-soft); color: var(--green); display: grid; place-items: center; margin: 0 auto 16px; }
.result-box h2 { margin: 0 0 8px; font-size: 22px; } .result-box p { margin: 0; color: var(--muted); font-size: 13px; }
@media (max-width: 860px) { .flip-board { grid-template-columns: repeat(3, 1fr); } .flip-face { font-size: 12px; } }
@media (max-width: 480px) { .flip-board { grid-template-columns: repeat(2, 1fr); } }
</style>
