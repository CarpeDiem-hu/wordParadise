<script setup>
import { computed, nextTick, onUnmounted, ref } from 'vue'
import GameFrame from '../../components/GameFrame.vue'
import AppIcon from '../../components/AppIcon.vue'
import WordKeyboard from '../../components/WordKeyboard.vue'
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
const questionCount = ref(10)
const status = ref('idle')
const questions = ref([])
const index = ref(0)
const answer = ref('')
const answered = ref(null)
const answers = ref([])
const hintOn = ref(false)
const score = ref(0)
const combo = ref(0)
const seconds = ref(0)
const best = ref(load('best-spell', 0))
const inputEl = ref(null)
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
  if (!pool.length) return
  questions.value = shuffle(pool).slice(0, Math.min(questionCount.value, pool.length))
  index.value = 0
  answer.value = ''
  answered.value = null
  answers.value = []
  hintOn.value = false
  score.value = 0
  combo.value = 0
  seconds.value = 0
  status.value = 'playing'
  timer = setInterval(() => { seconds.value++ }, 1000)
  nextTick(() => {
    inputEl.value?.focus()
    playCurrent()
  })
}

function playCurrent() {
  const q = questions.value[index.value]
  if (q) speak(q.word, { rate: settings.rate })
}

function submit() {
  if (status.value !== 'playing' || answered.value !== null || !answer.value.trim()) return
  const q = questions.value[index.value]
  const correct = answer.value.trim().toLowerCase().replace(/\s+/g, ' ') === q.word.toLowerCase()
  answered.value = correct
  answers.value[index.value] = correct
  feedbackFx(correct)
  if (correct) {
    combo.value++
    score.value += 100 + (combo.value - 1) * 20
  } else {
    combo.value = 0
    score.value = Math.max(0, score.value - 10)
  }
}

function next() {
  if (index.value < questions.value.length - 1) {
    index.value++
    answer.value = ''
    answered.value = null
    hintOn.value = false
    nextTick(() => {
      inputEl.value?.focus()
      playCurrent()
    })
  } else {
    finish()
  }
}

function finish() {
  clearInterval(timer)
  status.value = 'done'
  if (score.value > best.value) {
    best.value = score.value
    save('best-spell', score.value)
  }
  const correctCount = answers.value.filter(Boolean).length
  progress.addGameResult(correctCount, questions.value.length, Math.round(score.value / 10))
}

onUnmounted(() => clearInterval(timer))

const current = computed(() => questions.value[index.value])
const finished = computed(() => status.value === 'done')
const correctNum = computed(() => answers.value.filter(Boolean).length)
</script>

<template>
  <GameFrame title="拼写闯关" subtitle="看释义、听发音，把单词完整地拼写出来" :score="score" :combo="combo" :seconds="seconds" :best="best" @restart="startGame">
    <div class="controls card">
      <div class="field"><label>单词范围</label><select v-model="grade" class="select"><option value="all">全部年级</option><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select></div>
      <div class="field"><label>题目数量</label><select v-model.number="questionCount" class="select"><option :value="6">6 题</option><option :value="10">10 题</option><option :value="15">15 题</option></select></div>
      <button class="btn btn-purple" :disabled="status === 'playing'" @click="startGame"><AppIcon name="play" :size="15" /> {{ status === 'playing' ? '游戏中…' : '开始游戏' }}</button>
      <span class="spacer"></span>
      <span class="small muted" v-if="status === 'playing'">第 {{ index + 1 }} / {{ questions.length }} 题</span>
    </div>

    <div v-if="status === 'idle'" class="idle-card">
      <span class="idle-icon"><AppIcon name="keyboard" :size="44" /></span>
      <h2>拼写能力大挑战</h2>
      <p>看中文、听发音，然后拼出英文单词。连续答对可以获得连击加分！</p>
      <button class="btn btn-purple btn-lg" @click="startGame"><AppIcon name="bolt" :size="17" /> 立即开始</button>
    </div>

    <div v-else-if="current" class="spell-card anim-pop" :key="index">
      <div class="spell-meaning">{{ current.meaning }}</div>
      <div class="spell-meta">
        <span class="chip chip-purple">{{ GRADE_LABELS[current.grade] }}</span>
        <span class="chip chip-gray">{{ current.phonetic }}</span>
      </div>
      <button class="play-btn" @click="playCurrent"><AppIcon name="speaker" :size="17" /> 听发音</button>

      <div v-if="!hintOn && answered === null" class="hint-line"><button class="hint-btn" @click="hintOn = true"><AppIcon name="bulb" :size="14" /> 提示首字母</button></div>
      <div v-if="hintOn && answered === null" class="hint-reveal anim-pop">首字母是 <b>{{ current.word[0] }}</b> · 共 {{ current.word.length }} 个字母</div>

      <div class="input-row">
        <WordKeyboard
          ref="inputEl" v-model="answer" input-class="spell-input" tone="purple"
          :class="{ shake: answered === false, ok: answered === true }" :disabled="answered !== null"
          placeholder="输入英文单词" submit-label="提交" @submit="submit"
          @keyup.enter="answered !== null ? next() : submit()"
        />
        <button v-if="answered === null" class="btn btn-purple btn-lg" :disabled="!answer.trim()" @click="submit">提交</button>
        <button v-else class="btn btn-purple btn-lg" @click="next">{{ index === questions.length - 1 ? '查看结果' : '下一题' }} <AppIcon name="chevron" :size="15" /></button>
      </div>

      <div v-if="answered !== null" class="spell-feedback anim-pop" :class="answered ? 'ok' : 'no'">
        <AppIcon :name="answered ? 'check' : 'close'" :size="18" />
        <span>{{ answered ? '拼写正确！' : '正确答案是' }}</span>
        <b>{{ current.word }}</b>
        <span class="muted small">{{ current.example }}</span>
      </div>
    </div>

    <div v-if="finished" class="result-overlay anim-pop">
      <div class="result-box">
        <span class="result-icon"><AppIcon name="keyboard" :size="42" /></span>
        <h2>拼写闯关完成！</h2>
        <p>答对 {{ correctNum }} / {{ questions.length }} 题 · 用时 {{ seconds }} 秒 · 得分 {{ score }}</p>
        <div class="row" style="justify-content:center;margin-top:18px">
          <button class="btn btn-purple btn-lg" @click="startGame"><AppIcon name="refresh" :size="17" /> 再玩一次</button>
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
.idle-icon { width: 90px; height: 90px; border-radius: 26px; background: var(--purple-soft); color: var(--purple); display: grid; place-items: center; margin: 0 auto 18px; }
.idle-card h2 { margin: 0 0 6px; font-size: 21px; } .idle-card p { color: var(--muted); font-size: 13px; margin: 0 0 22px; }

.spell-card { background: #fff; border-radius: 24px; padding: 34px; text-align: center; box-shadow: var(--shadow-lg); max-width: 600px; margin: 0 auto; }
.spell-meaning { font-size: 30px; font-weight: 900; }
.spell-meta { display: flex; justify-content: center; gap: 8px; margin: 12px 0 16px; }
.play-btn { border: none; background: var(--purple-soft); color: var(--purple); border-radius: 11px; padding: 9px 16px; font-weight: 800; font-size: 13px; display: inline-flex; align-items: center; gap: 7px; }
.play-btn:hover { background: var(--purple); color: #fff; }
.hint-line { margin-top: 16px; }
.hint-btn { border: none; background: #fff7e8; color: #d97a17; border-radius: 9px; padding: 7px 12px; font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; }
.hint-reveal { margin-top: 14px; font-size: 13px; color: #7c6898; }
.input-row { display: flex; gap: 10px; margin-top: 20px; }
:deep(.spell-input) { flex: 1; min-width: 0; border: 2px solid var(--border); border-radius: 14px; padding: 13px 16px; font-size: 19px; font-weight: 800; text-align: center; outline: none; }
:deep(.spell-input:focus) { border-color: var(--purple); box-shadow: 0 0 0 4px rgba(165,94,234,.1); }
:deep(.word-input-wrap.ok .spell-input) { border-color: var(--green); }
:deep(.word-input-wrap.shake .spell-input) { border-color: var(--red); animation: shake .35s ease; }
.spell-feedback { display: flex; align-items: center; justify-content: center; gap: 9px; margin-top: 18px; padding: 12px; border-radius: 12px; font-size: 13px; flex-wrap: wrap; }
.spell-feedback.ok { background: var(--green-soft); color: #16845f; }
.spell-feedback.no { background: var(--red-soft); color: #d63c4d; }
.spell-feedback b { font-size: 18px; }

.result-overlay { position: fixed; inset: 0; background: rgba(28,38,70,.42); backdrop-filter: blur(4px); display: grid; place-items: center; z-index: 90; padding: 20px; }
.result-box { background: #fff; border-radius: 24px; padding: 34px; text-align: center; box-shadow: var(--shadow-lg); max-width: 430px; }
.result-icon { width: 80px; height: 80px; border-radius: 24px; background: var(--purple-soft); color: var(--purple); display: grid; place-items: center; margin: 0 auto 16px; }
.result-box h2 { margin: 0 0 8px; font-size: 22px; } .result-box p { margin: 0; color: var(--muted); font-size: 13px; }
@media (max-width: 600px) { .spell-card { padding: 20px; } .input-row { flex-direction: column; } .spell-meaning { font-size: 24px; } }
</style>
