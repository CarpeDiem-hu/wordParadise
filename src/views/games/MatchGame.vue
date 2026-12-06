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
const selected = ref([])
const matched = ref([])
const wrongPair = ref([])
const score = ref(0)
const combo = ref(0)
const moves = ref(0)
const seconds = ref(0)
const best = ref(load('best-match', 0))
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
  selected.value = []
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
  if (matched.value.includes(tile.key) || selected.value.some((s) => s.key === tile.key)) return
  if (selected.value.length >= 2) return
  if (tile.type === 'en') speak(tile.word, { rate: settings.rate })
  selected.value = [...selected.value, tile]
  if (selected.value.length === 2) {
    moves.value++
    const [a, b] = selected.value
    if (a.pair === b.pair && a.type !== b.type) {
      combo.value++
      score.value += 100 + (combo.value - 1) * 20
      matched.value = [...matched.value, a.key, b.key]
      selected.value = []
      feedbackFx(true)
      if (matched.value.length === tiles.value.length) finish()
    } else {
      combo.value = 0
      feedbackFx(false)
      score.value = Math.max(0, score.value - 10)
      wrongPair.value = selected.value.map((s) => s.key)
      const snapshot = selected.value
      setTimeout(() => {
        selected.value = []
        wrongPair.value = []
      }, 700)
    }
  }
}

function finish() {
  clearInterval(timer)
  status.value = 'done'
  if (score.value > best.value) {
    best.value = score.value
    save('best-match', score.value)
  }
  progress.addGameResult(matched.value.length / 2, tiles.value.length / 2, Math.round(score.value / 10))
}

onUnmounted(() => clearInterval(timer))

const finished = computed(() => status.value === 'done')
</script>

<template>
  <GameFrame title="配对消消乐" subtitle="点击英文单词和它的中文意思，配成一对就消除！" :score="score" :combo="combo" :seconds="seconds" :best="best" @restart="startGame">
    <div class="controls card">
      <div class="field"><label>单词范围</label><select v-model="grade" class="select"><option value="all">全部年级</option><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select></div>
      <div class="field"><label>配对数量</label><select v-model.number="pairCount" class="select"><option :value="4">4 对（简单）</option><option :value="6">6 对（普通）</option><option :value="8">8 对（挑战）</option></select></div>
      <button class="btn btn-primary" :disabled="status === 'playing'" @click="startGame"><AppIcon name="play" :size="15" /> {{ status === 'playing' ? '游戏中…' : '开始游戏' }}</button>
      <span class="spacer"></span>
      <span class="small muted">已用 {{ moves }} 步</span>
    </div>

    <div v-if="status === 'idle'" class="idle-card">
      <span class="idle-icon"><AppIcon name="cards" :size="44" /></span>
      <h2>准备好挑战了吗？</h2>
      <p>选择范围和难度，点击「开始游戏」即可。</p>
      <button class="btn btn-primary btn-lg" @click="startGame"><AppIcon name="bolt" :size="17" /> 立即开始</button>
    </div>

    <div v-else class="board" :class="{ 'board-done': finished }">
      <button
        v-for="tile in tiles" :key="tile.key" class="tile"
        :class="[tile.type, {
          picked: selected.some(s => s.key === tile.key),
          wrong: wrongPair.includes(tile.key),
          gone: matched.includes(tile.key)
        }]"
        :disabled="matched.includes(tile.key)" @click="pick(tile)"
      >
        <span class="tile-text">{{ tile.text }}</span>
        <span v-if="tile.type === 'en'" class="tile-sound"><AppIcon name="speaker" :size="12" /></span>
      </button>
    </div>

    <div v-if="finished" class="result-overlay anim-pop">
      <div class="result-box">
        <span class="result-icon"><AppIcon name="trophy" :size="42" fill /></span>
        <h2>全部配对成功！</h2>
        <p>用时 {{ seconds }} 秒 · 共 {{ moves }} 步 · 得分 {{ score }}</p>
        <div class="row" style="justify-content:center;margin-top:18px">
          <button class="btn btn-primary btn-lg" @click="startGame"><AppIcon name="refresh" :size="17" /> 再玩一次</button>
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
.idle-icon { width: 90px; height: 90px; border-radius: 26px; background: var(--primary-soft); color: var(--primary); display: grid; place-items: center; margin: 0 auto 18px; }
.idle-card h2 { margin: 0 0 6px; font-size: 21px; } .idle-card p { color: var(--muted); font-size: 13px; margin: 0 0 22px; }

.board { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.tile { position: relative; min-height: 96px; border-radius: 16px; border: 2px solid transparent; font-weight: 800; font-size: 15px; padding: 12px; display: flex; align-items: center; justify-content: center; text-align: center; transition: transform .2s, opacity .3s, background .2s; word-break: break-word; }
.tile.en { background: var(--primary-soft); color: var(--primary-dark); border-color: #dbe4ff; }
.tile.cn { background: var(--orange-soft); color: #c96a0e; border-color: #ffe4c4; }
.tile:hover:not(:disabled) { transform: translateY(-3px); box-shadow: var(--shadow); }
.tile.picked { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(91,124,250,.16); transform: scale(1.03); }
.tile.cn.picked { border-color: var(--orange); box-shadow: 0 0 0 3px rgba(255,159,67,.18); }
.tile.wrong { animation: shake .4s ease; border-color: var(--red) !important; }
.tile.gone { opacity: 0; transform: scale(.5); pointer-events: none; }
.tile-sound { position: absolute; right: 8px; top: 8px; opacity: .55; }

.result-overlay { position: fixed; inset: 0; background: rgba(28,38,70,.42); backdrop-filter: blur(4px); display: grid; place-items: center; z-index: 90; padding: 20px; }
.result-box { background: #fff; border-radius: 24px; padding: 34px; text-align: center; box-shadow: var(--shadow-lg); max-width: 420px; }
.result-icon { width: 80px; height: 80px; border-radius: 24px; background: var(--orange-soft); color: var(--orange); display: grid; place-items: center; margin: 0 auto 16px; }
.result-box h2 { margin: 0 0 8px; font-size: 22px; } .result-box p { margin: 0; color: var(--muted); font-size: 13px; }

@media (max-width: 860px) { .board { grid-template-columns: repeat(3, 1fr); } .tile { min-height: 76px; font-size: 13px; } }
@media (max-width: 480px) { .board { grid-template-columns: repeat(2, 1fr); } }
</style>
