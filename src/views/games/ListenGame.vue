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
const questionCount = ref(10)
const status = ref('idle')
const questions = ref([])
const index = ref(0)
const answered = ref(null)
const chosen = ref(null)
const answers = ref([])
const score = ref(0)
const combo = ref(0)
const seconds = ref(0)
const best = ref(load('best-listen', 0))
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
  if (pool.length < 4) return
  const shuffled = shuffle(pool)
  const count = Math.min(questionCount.value, shuffled.length)
  questions.value = shuffled.slice(0, count).map((answer, i) => {
    const distractors = shuffled.filter((w) => w.id !== answer.id).slice(0, 3)
    return { answer, options: shuffle([answer, ...distractors]), id: i }
  })
  index.value = 0
  answered.value = null
  chosen.value = null
  answers.value = []
  score.value = 0
  combo.value = 0
  seconds.value = 0
  status.value = 'playing'
  timer = setInterval(() => { seconds.value++ }, 1000)
  playCurrent()
}

function playCurrent() {
  const q = questions.value[index.value]
  if (q) speak(q.answer.word, { rate: settings.rate })
}

function choose(option) {
  if (status.value !== 'playing' || answered.value !== null) return
  const q = questions.value[index.value]
  const correct = option.id === q.answer.id
  chosen.value = option.id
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
    answered.value = null
    chosen.value = null
    playCurrent()
  } else {
    finish()
  }
}

function finish() {
  clearInterval(timer)
  status.value = 'done'
  const correctCount = answers.value.filter(Boolean).length
  if (score.value > best.value) {
    best.value = score.value
    save('best-listen', score.value)
  }
  progress.addGameResult(correctCount, questions.value.length, Math.round(score.value / 10))
}

onUnmounted(() => clearInterval(timer))

const current = computed(() => questions.value[index.value])
const finished = computed(() => status.value === 'done')
const correctNum = computed(() => answers.value.filter(Boolean).length)
</script>

<template>
  <GameFrame title="听音辨词" subtitle="认真听发音，从四个选项中选出正确的单词" :score="score" :combo="combo" :seconds="seconds" :best="best" @restart="startGame">
    <div class="controls card">
      <div class="field"><label>单词范围</label><select v-model="grade" class="select"><option value="all">全部年级</option><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select></div>
      <div class="field"><label>题目数量</label><select v-model.number="questionCount" class="select"><option :value="6">6 题</option><option :value="10">10 题</option><option :value="15">15 题</option></select></div>
      <button class="btn btn-orange" :disabled="status === 'playing'" @click="startGame"><AppIcon name="play" :size="15" /> {{ status === 'playing' ? '游戏中…' : '开始游戏' }}</button>
      <span class="spacer"></span>
      <span class="small muted" v-if="status === 'playing'">第 {{ index + 1 }} / {{ questions.length }} 题</span>
    </div>

    <div v-if="status === 'idle'" class="idle-card">
      <span class="idle-icon"><AppIcon name="headphone" :size="44" /></span>
      <h2>用耳朵记单词</h2>
      <p>听系统朗读，选出你听到的那个单词。听不清可以多点几遍。</p>
      <button class="btn btn-orange btn-lg" @click="startGame"><AppIcon name="bolt" :size="17" /> 立即开始</button>
    </div>

    <div v-else-if="current" class="quiz-card anim-pop" :key="current.id">
      <div class="quiz-top">
        <span class="chip chip-orange">听一听</span>
        <span class="small muted">点击喇叭可重复播放</span>
      </div>
      <button class="play-circle" @click="playCurrent"><AppIcon name="speaker" :size="34" /></button>
      <div class="sound-waves"><i></i><i></i><i></i><i></i><i></i></div>

      <div class="options">
        <button
          v-for="opt in current.options" :key="opt.id" class="option"
          :class="{
            correct: answered !== null && opt.id === current.answer.id,
            wrong: answered === false && opt.id === chosen,
            dim: answered !== null && opt.id !== current.answer.id && opt.id !== chosen
          }" @click="choose(opt)"
        >
          <span class="opt-letter">{{ ['A','B','C','D'][current.options.indexOf(opt)] }}</span>
          <strong>{{ opt.word }}</strong>
          <AppIcon v-if="answered !== null && opt.id === current.answer.id" name="check" :size="18" />
          <AppIcon v-else-if="answered === false && opt.id === chosen" name="close" :size="18" />
        </button>
      </div>

      <div v-if="answered !== null" class="feedback-row anim-pop">
        <span :class="answered ? 'ok' : 'no'">{{ answered ? '回答正确！+100 分' : `正确答案：${current.answer.word}` }}</span>
        <span class="muted small">{{ current.answer.meaning }}</span>
        <button class="btn btn-primary" @click="next">{{ index === questions.length - 1 ? '查看结果' : '下一题' }} <AppIcon name="chevron" :size="15" /></button>
      </div>
    </div>

    <div v-if="finished" class="result-overlay anim-pop">
      <div class="result-box">
        <span class="result-icon"><AppIcon name="headphone" :size="42" /></span>
        <h2>听力挑战完成！</h2>
        <p>答对 {{ correctNum }} / {{ questions.length }} 题 · 用时 {{ seconds }} 秒 · 得分 {{ score }}</p>
        <div class="row" style="justify-content:center;margin-top:18px">
          <button class="btn btn-orange btn-lg" @click="startGame"><AppIcon name="refresh" :size="17" /> 再玩一次</button>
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
.idle-icon { width: 90px; height: 90px; border-radius: 26px; background: var(--orange-soft); color: var(--orange); display: grid; place-items: center; margin: 0 auto 18px; }
.idle-card h2 { margin: 0 0 6px; font-size: 21px; } .idle-card p { color: var(--muted); font-size: 13px; margin: 0 0 22px; }

.quiz-card { background: #fff; border-radius: 24px; padding: 30px; text-align: center; box-shadow: var(--shadow-lg); max-width: 600px; margin: 0 auto; }
.quiz-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.play-circle { width: 80px; height: 80px; border-radius: 50%; border: none; background: var(--orange); color: #fff; display: grid; place-items: center; box-shadow: 0 10px 24px rgba(255,159,67,.32); transition: .15s; }
.play-circle:hover { transform: scale(1.07); }
.sound-waves { display: flex; align-items: flex-end; justify-content: center; gap: 4px; height: 22px; margin: 14px 0 24px; }
.sound-waves i { width: 4px; border-radius: 4px; background: var(--orange); animation: wave 1s ease-in-out infinite; }
.sound-waves i:nth-child(1) { height: 8px; animation-delay: 0s; }
.sound-waves i:nth-child(2) { height: 16px; animation-delay: .1s; }
.sound-waves i:nth-child(3) { height: 22px; animation-delay: .2s; }
.sound-waves i:nth-child(4) { height: 14px; animation-delay: .3s; }
.sound-waves i:nth-child(5) { height: 9px; animation-delay: .4s; }
@keyframes wave { 0%,100% { transform: scaleY(.5); } 50% { transform: scaleY(1); } }

.options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.option { display: flex; align-items: center; gap: 10px; text-align: left; border: 2px solid var(--border); background: #fbfcff; border-radius: 14px; padding: 13px 14px; transition: .15s; }
.option:hover:not(.dim) { border-color: var(--orange); background: var(--orange-soft); }
.option strong { flex: 1; font-size: 15px; }
.opt-letter { width: 26px; height: 26px; border-radius: 8px; background: #eef2fb; color: #7d89a8; display: grid; place-items: center; font-size: 12px; font-weight: 900; flex: 0 0 26px; }
.option.correct { border-color: var(--green); background: var(--green-soft); color: #16845f; }
.option.wrong { border-color: var(--red); background: var(--red-soft); color: #d63c4d; }
.option.dim { opacity: .5; }
.feedback-row { display: flex; align-items: center; gap: 10px; margin-top: 18px; padding: 12px 14px; background: #f8faff; border-radius: 12px; text-align: left; flex-wrap: wrap; }
.feedback-row .ok { color: var(--green); font-weight: 900; font-size: 13px; }
.feedback-row .no { color: var(--red); font-weight: 900; font-size: 13px; }

.result-overlay { position: fixed; inset: 0; background: rgba(28,38,70,.42); backdrop-filter: blur(4px); display: grid; place-items: center; z-index: 90; padding: 20px; }
.result-box { background: #fff; border-radius: 24px; padding: 34px; text-align: center; box-shadow: var(--shadow-lg); max-width: 430px; }
.result-icon { width: 80px; height: 80px; border-radius: 24px; background: var(--orange-soft); color: var(--orange); display: grid; place-items: center; margin: 0 auto 16px; }
.result-box h2 { margin: 0 0 8px; font-size: 22px; } .result-box p { margin: 0; color: var(--muted); font-size: 13px; }
@media (max-width: 600px) { .options { grid-template-columns: 1fr; } .quiz-card { padding: 20px; } }
</style>
