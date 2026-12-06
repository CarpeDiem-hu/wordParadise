<script setup>
import { computed, ref, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import WordKeyboard from '../components/WordKeyboard.vue'
import { useWordStore } from '../stores/words'
import { useProgressStore } from '../stores/progress'
import { useSettingsStore } from '../stores/settings'
import { GRADE_LABELS, ALL_GRADES } from '../data/textbook'
import { speak, stopSpeak } from '../utils/speech'

const router = useRouter()
const wordStore = useWordStore()
const progress = useProgressStore()
const settings = useSettingsStore()

const mode = ref('setup') // setup | learn | dictation | result
const grade = ref(settings.selectedGrade)
const scope = ref('unmastered')
const count = ref(10)

const queue = ref([])
const index = ref(0)
const revealed = ref(false)
const hintOn = ref(false)
const answer = ref('')
const results = ref([])
const feedback = ref(null) // 'correct' | 'wrong' | null
const inputEl = ref(null)

const scopes = [
  { value: 'unmastered', label: '未掌握', desc: '新词 + 学习中' },
  { value: 'all', label: '全部单词', desc: '随机抽取' },
  { value: 'mastered', label: '已掌握复习', desc: '巩固记忆' },
  { value: 'wrong', label: '错题本', desc: '默写错过的' }
]

const candidates = computed(() => {
  let list = grade.value === 'all' ? wordStore.words : wordStore.wordsByGrade(grade.value)
  list = list.filter((w) => {
    const status = progress.statusOf(w.id)
    const rec = progress.recordOf(w.id)
    if (scope.value === 'unmastered') return status !== 'mastered'
    if (scope.value === 'mastered') return status === 'mastered'
    if (scope.value === 'wrong') return rec && rec.wrong > 0
    return true
  })
  return list
})

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function start(targetMode) {
  const list = shuffle(candidates.value).slice(0, Number(count.value))
  if (!list.length) return
  queue.value = list
  index.value = 0
  results.value = []
  feedback.value = null
  answer.value = ''
  revealed.value = false
  hintOn.value = false
  mode.value = targetMode
  if (targetMode === 'learn') {
    progress.markLearned(list.map((w) => w.id))
    nextTick(() => autoPlay())
  } else {
    nextTick(() => inputEl.value?.focus())
    nextTick(() => autoPlay())
  }
}

function autoPlay() {
  if (settings.autoPlay && queue.value[index.value]) {
    speak(queue.value[index.value].word, { rate: settings.rate })
  }
}

function playWord() {
  const w = queue.value[index.value]
  if (w) speak(w.word, { rate: settings.rate })
}

function playExample() {
  const w = queue.value[index.value]
  if (w?.example) speak(w.example, { rate: settings.rate })
}

const current = computed(() => queue.value[index.value])
const progressPercent = computed(() => queue.value.length ? index.value / queue.value.length * 100 : 0)

function confirmSubmit() {
  if (!current.value || feedback.value) return
  const userAnswer = answer.value.trim().toLowerCase().replace(/\s+/g, ' ')
  const correct = userAnswer === current.value.word.trim().toLowerCase()
  feedback.value = correct ? 'correct' : 'wrong'
  results.value.push({ id: current.value.id, word: current.value.word, correct })
  progress.recordDictation(current.value.id, correct)
}

function next() {
  if (index.value < queue.value.length - 1) {
    index.value++
    answer.value = ''
    feedback.value = null
    revealed.value = false
    hintOn.value = false
    nextTick(() => {
      inputEl.value?.focus()
      autoPlay()
    })
  } else {
    finish()
  }
}

function finish() {
  stopSpeak()
  mode.value = 'result'
}

function retryWrong() {
  const wrongIds = results.value.filter((r) => !r.correct).map((r) => r.id)
  if (!wrongIds.length) return
  queue.value = shuffle(wordStore.words.filter((w) => wrongIds.includes(w.id)))
  index.value = 0
  results.value = []
  feedback.value = null
  answer.value = ''
  mode.value = 'dictation'
  nextTick(() => inputEl.value?.focus())
}

function exitSession() {
  stopSpeak()
  mode.value = 'setup'
}

watch(grade, (v) => { settings.setGrade(v) })

const correctCount = computed(() => results.value.filter((r) => r.correct).length)
const wrongList = computed(() => results.value.filter((r) => !r.correct))
const resultAccuracy = computed(() => results.value.length ? Math.round(correctCount.value / results.value.length * 100) : 0)
</script>

<template>
  <div class="page learn-page">
    <!-- 配置区 -->
    <template v-if="mode === 'setup'">
      <div class="page-head">
        <div>
          <h1 class="page-title">学习 · 默写闭环</h1>
          <p class="page-subtitle">先认读，再默写。能写出来，才是真正记住了。</p>
        </div>
        <div class="row">
          <span class="chip chip-orange"><AppIcon name="fire" :size="14" fill /> 连续 {{ progress.streak }} 天</span>
          <span class="chip chip-green"><AppIcon name="check" :size="14" /> 已掌握 {{ progress.stats.mastered }}</span>
        </div>
      </div>

      <section class="card setup-card">
        <div class="card-title"><AppIcon name="filter" :size="18" /> 第一步：选择学习内容</div>
        <div class="field" style="max-width:320px;margin-bottom:16px">
          <label>选择年级</label>
          <select v-model="grade" class="select">
            <option value="all">全部年级</option>
            <option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option>
          </select>
        </div>

        <label class="sub-label">学习范围</label>
        <div class="scope-grid">
          <button v-for="s in scopes" :key="s.value" class="scope-item" :class="{ active: scope === s.value }" @click="scope = s.value">
            <strong>{{ s.label }}</strong><small>{{ s.desc }}</small>
          </button>
        </div>

        <label class="sub-label" style="margin-top:18px">本轮数量</label>
        <div class="tabs">
          <button v-for="n in [5, 10, 15, 20]" :key="n" class="tab" :class="{ active: count === n }" @click="count = n">{{ n }} 个</button>
        </div>

        <div class="setup-footer">
          <div class="candidate-info">
            <AppIcon name="info" :size="16" />
            <span>当前范围内共 <b>{{ candidates.length }}</b> 个可选单词</span>
          </div>
          <div class="row">
            <button class="btn btn-ghost btn-lg" :disabled="!candidates.length" @click="start('learn')"><AppIcon name="book" :size="18" /> 先背一背</button>
            <button class="btn btn-primary btn-lg" :disabled="!candidates.length" @click="start('dictation')"><AppIcon name="pencil" :size="18" /> 直接默写</button>
          </div>
        </div>
      </section>

      <div class="tip-row">
        <div class="tip-item"><span class="tip-icon blue"><AppIcon name="speaker" :size="20" /></span><div><strong>多听</strong><p>每个单词都配有标准发音</p></div></div>
        <div class="tip-item"><span class="tip-icon orange"><AppIcon name="pencil" :size="20" /></span><div><strong>多写</strong><p>默写正确 3 次才算掌握</p></div></div>
        <div class="tip-item"><span class="tip-icon green"><AppIcon name="refresh" :size="20" /></span><div><strong>多复习</strong><p>错词自动进入错题本</p></div></div>
      </div>
    </template>

    <!-- 背诵卡片 -->
    <template v-else-if="mode === 'learn'">
      <div class="session-head">
        <button class="btn btn-ghost btn-sm" @click="exitSession"><AppIcon name="back" :size="15" /> 退出</button>
        <div class="session-progress">
          <span class="small muted">{{ index + 1 }} / {{ queue.length }}</span>
          <div class="progress-track"><div class="progress-fill" :style="{ width: progressPercent + '%' }" /></div>
        </div>
        <span class="chip chip-purple">背诵模式</span>
      </div>

      <div v-if="current" class="flashcard anim-pop" :key="current.id">
        <div class="fc-top">
          <span class="chip chip-purple">{{ GRADE_LABELS[current.grade] }}</span>
          <span class="chip" :class="progress.statusOf(current.id) === 'mastered' ? 'chip-green' : 'chip-orange'">
            {{ progress.statusOf(current.id) === 'mastered' ? '已掌握' : '学习中' }}
          </span>
        </div>
        <div class="fc-word">{{ current.word }}</div>
        <div class="fc-phonetic">{{ current.phonetic }}</div>
        <div class="fc-speak">
          <button class="play-circle" @click="playWord"><AppIcon name="speaker" :size="28" /></button>
          <span class="tiny muted">点我听发音</span>
        </div>

        <div v-if="revealed" class="fc-reveal anim-pop">
          <div class="fc-meaning">{{ current.meaning }}</div>
          <div v-if="current.example" class="fc-example">
            <p>{{ current.example }}</p>
            <p class="muted">{{ current.exampleCn }}</p>
            <button class="btn btn-sm btn-ghost" @click="playExample"><AppIcon name="speaker" :size="14" /> 读例句</button>
          </div>
        </div>
        <button v-else class="reveal-btn" @click="revealed = true"><AppIcon name="info" :size="17" /> 显示释义和例句</button>
      </div>

      <div class="session-actions">
        <button class="btn btn-ghost" :disabled="index === 0" @click="index--; revealed = false"><AppIcon name="back" :size="16" /> 上一个</button>
        <button class="btn btn-primary btn-lg" @click="next"><AppIcon name="check" :size="18" /> {{ index === queue.length - 1 ? '完成背诵' : '记住了，下一个' }}</button>
      </div>
    </template>

    <!-- 默写模式 -->
    <template v-else-if="mode === 'dictation'">
      <div class="session-head">
        <button class="btn btn-ghost btn-sm" @click="exitSession"><AppIcon name="back" :size="15" /> 退出</button>
        <div class="session-progress">
          <span class="small muted">{{ index + 1 }} / {{ queue.length }}</span>
          <div class="progress-track"><div class="progress-fill orange" :style="{ width: progressPercent + '%' }" /></div>
        </div>
        <span class="chip chip-orange">默写模式</span>
      </div>

      <div v-if="current" class="dictation-card anim-pop" :class="{ 'is-correct': feedback === 'correct', 'is-wrong': feedback === 'wrong' }" :key="current.id">
        <p class="dictation-tip">听发音，把单词拼写出来</p>
        <button class="play-circle big" @click="playWord"><AppIcon name="speaker" :size="36" /></button>
        <p class="tiny muted" style="margin:8px 0 18px">点喇叭可以再听一遍</p>

        <button v-if="!hintOn && !feedback" class="hint-btn" @click="hintOn = true"><AppIcon name="bulb" :size="15" /> 显示中文提示</button>
        <div v-if="hintOn && !feedback" class="hint-box anim-pop">
          <strong>{{ current.meaning }}</strong>
          <span v-if="current.phonetic" class="muted">{{ current.phonetic }}</span>
          <span class="chip chip-gray">首字母：{{ current.word[0] }}</span>
        </div>

        <div class="answer-area">
          <WordKeyboard
            ref="inputEl" v-model="answer" input-class="answer-input"
            :class="{ shake: feedback === 'wrong' }" :disabled="!!feedback"
            placeholder="在这里输入单词…" @submit="confirmSubmit"
            @keyup.enter="feedback ? next() : confirmSubmit()"
          />
          <button v-if="!feedback" class="btn btn-primary btn-lg" :disabled="!answer.trim()" @click="confirmSubmit">提交</button>
          <button v-else class="btn btn-primary btn-lg" @click="next">{{ index === queue.length - 1 ? '查看结果' : '下一个' }} <AppIcon name="chevron" :size="17" /></button>
        </div>

        <div v-if="feedback" class="feedback anim-pop" :class="feedback">
          <div class="feedback-head">
            <AppIcon :name="feedback === 'correct' ? 'check' : 'close'" :size="20" />
            <strong>{{ feedback === 'correct' ? '太棒了，拼写正确！' : '差一点，再记住它！' }}</strong>
          </div>
          <p>正确拼写：<b class="answer-word">{{ current.word }}</b> <span class="muted">{{ current.phonetic }}</span></p>
          <p class="small muted">{{ current.meaning }}　·　{{ current.example }}</p>
        </div>
      </div>
    </template>

    <!-- 结果页 -->
    <template v-else-if="mode === 'result'">
      <div class="result-card anim-pop">
        <div class="result-icon"><AppIcon name="trophy" :size="46" fill /></div>
        <h2>本轮默写完成！</h2>
        <p class="muted">每一次认真拼写，都在让单词变成你的朋友。</p>
        <div class="result-stats">
          <div><strong class="green">{{ correctCount }}</strong><span>拼写正确</span></div>
          <div><strong class="red">{{ wrongList.length }}</strong><span>需要复习</span></div>
          <div><strong class="blue">{{ resultAccuracy }}%</strong><span>正确率</span></div>
        </div>
        <div v-if="wrongList.length" class="wrong-words">
          <p class="small muted">这些单词再练一练：</p>
          <div class="row">
            <span v-for="w in wrongList" :key="w.id" class="chip chip-red">{{ w.word }} · {{ w.meaning }}</span>
          </div>
        </div>
        <div class="result-actions">
          <button v-if="wrongList.length" class="btn btn-orange btn-lg" @click="retryWrong"><AppIcon name="refresh" :size="17" /> 再练错词</button>
          <button class="btn btn-primary btn-lg" @click="start('dictation')"><AppIcon name="bolt" :size="17" /> 再来一轮</button>
          <router-link to="/" class="btn btn-ghost btn-lg">回到首页</router-link>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.setup-card { max-width: 860px; }
.sub-label { display: block; font-size: 13px; font-weight: 800; color: #64709a; margin-bottom: 10px; }
.scope-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.scope-item { text-align: left; border: 1.5px solid var(--border); background: #fbfcff; border-radius: 14px; padding: 13px; transition: .15s; }
.scope-item strong { display: block; font-size: 13px; }
.scope-item small { display: block; font-size: 11px; color: var(--muted); margin-top: 3px; }
.scope-item:hover { border-color: var(--primary); }
.scope-item.active { border-color: var(--primary); background: var(--primary-soft); box-shadow: 0 0 0 3px rgba(91,124,250,.1); }
.scope-item.active strong { color: var(--primary-dark); }
.setup-footer { margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.candidate-info { display: flex; align-items: center; gap: 7px; font-size: 13px; color: var(--muted); }
.candidate-info b { color: var(--primary); }
.tip-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 18px; }
.tip-item { display: flex; gap: 12px; align-items: center; background: #fff; border-radius: 16px; padding: 15px; box-shadow: var(--shadow); }
.tip-item strong { font-size: 14px; }
.tip-item p { margin: 2px 0 0; font-size: 11px; color: var(--muted); }
.tip-icon { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; flex: 0 0 40px; }
.tip-icon.blue { background: var(--primary-soft); color: var(--primary); }
.tip-icon.orange { background: var(--orange-soft); color: var(--orange); }
.tip-icon.green { background: var(--green-soft); color: var(--green); }

.session-head { display: flex; align-items: center; gap: 18px; margin-bottom: 20px; }
.session-progress { flex: 1; display: flex; align-items: center; gap: 10px; max-width: 420px; }
.session-progress .progress-track { flex: 1; }

.flashcard { background: #fff; border-radius: 26px; padding: 32px; text-align: center; box-shadow: var(--shadow-lg); border: 1px solid var(--border); max-width: 620px; margin: 0 auto; }
.fc-top { display: flex; justify-content: center; gap: 8px; }
.fc-word { font-size: 54px; font-weight: 900; letter-spacing: -1px; margin: 16px 0 2px; color: var(--text); }
.fc-phonetic { font-size: 18px; color: var(--muted); }
.fc-speak { display: flex; flex-direction: column; align-items: center; gap: 6px; margin: 18px 0; }
.play-circle { width: 62px; height: 62px; border-radius: 50%; border: none; background: var(--primary); color: #fff; display: grid; place-items: center; box-shadow: 0 10px 24px rgba(91,124,250,.3); transition: .15s; }
.play-circle:hover { transform: scale(1.08); }
.play-circle.big { width: 78px; height: 78px; background: var(--orange); box-shadow: 0 10px 24px rgba(255,159,67,.32); }
.reveal-btn { margin: 8px auto 0; border: 1.5px dashed var(--primary); color: var(--primary); background: var(--primary-soft); border-radius: 12px; padding: 10px 18px; font-weight: 800; font-size: 13px; display: inline-flex; align-items: center; gap: 7px; }
.fc-reveal { margin-top: 16px; padding-top: 18px; border-top: 1px dashed var(--border); }
.fc-meaning { font-size: 22px; font-weight: 900; color: var(--primary-dark); }
.fc-example { margin-top: 14px; background: #f8faff; border-radius: 14px; padding: 14px; }
.fc-example p { margin: 0 0 4px; font-size: 14px; }
.fc-example p.muted { font-size: 12px; }
.session-actions { display: flex; justify-content: center; gap: 14px; margin-top: 22px; }

.dictation-card { background: #fff; border-radius: 26px; padding: 34px; text-align: center; box-shadow: var(--shadow-lg); border: 2px solid transparent; max-width: 620px; margin: 0 auto; transition: .2s; }
.dictation-card.is-correct { border-color: var(--green); }
.dictation-card.is-wrong { border-color: var(--red); }
.dictation-tip { font-size: 15px; font-weight: 800; margin: 0 0 18px; color: #66729a; }
.hint-btn { border: none; background: var(--orange-soft); color: #d97a17; border-radius: 10px; padding: 8px 14px; font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; }
.hint-box { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 14px auto 0; padding: 12px; background: #fff9ef; border-radius: 12px; flex-wrap: wrap; }
.hint-box strong { font-size: 18px; color: #c96a0e; }
.hint-box span { font-size: 12px; }
.answer-area { display: flex; gap: 10px; margin-top: 22px; }
:deep(.answer-input) { flex: 1; min-width: 0; border: 2px solid var(--border); border-radius: 14px; padding: 13px 16px; font-size: 20px; font-weight: 800; text-align: center; letter-spacing: 1px; outline: none; }
:deep(.answer-input:focus) { border-color: var(--primary); box-shadow: 0 0 0 4px rgba(91,124,250,.1); }
:deep(.word-input-wrap.shake .answer-input) { animation: shake .35s ease; border-color: var(--red); }
.feedback { margin-top: 20px; border-radius: 15px; padding: 16px; text-align: left; }
.feedback.correct { background: var(--green-soft); }
.feedback.wrong { background: var(--red-soft); }
.feedback-head { display: flex; align-items: center; gap: 8px; font-size: 15px; margin-bottom: 8px; }
.feedback.correct .feedback-head { color: #16845f; }
.feedback.wrong .feedback-head { color: #d63c4d; }
.feedback p { margin: 4px 0; font-size: 13px; }
.answer-word { font-size: 18px; }

.result-card { max-width: 560px; margin: 10px auto; background: #fff; border-radius: 26px; padding: 36px; text-align: center; box-shadow: var(--shadow-lg); }
.result-icon { width: 88px; height: 88px; margin: 0 auto 16px; border-radius: 26px; display: grid; place-items: center; background: var(--orange-soft); color: var(--orange); }
.result-card h2 { margin: 0 0 6px; font-size: 24px; font-weight: 900; }
.result-card > p { font-size: 13px; margin: 0; }
.result-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 24px 0; }
.result-stats > div { background: #f8faff; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; }
.result-stats strong { font-size: 26px; font-weight: 900; }
.result-stats span { font-size: 11px; color: var(--muted); }
.result-stats .green { color: var(--green); } .result-stats .red { color: var(--red); } .result-stats .blue { color: var(--primary); }
.wrong-words { background: var(--red-soft); border-radius: 14px; padding: 14px; margin-bottom: 20px; text-align: left; }
.wrong-words p { margin: 0 0 8px; }
.result-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }

@media (max-width: 860px) {
  .scope-grid { grid-template-columns: 1fr 1fr; }
  .tip-row { grid-template-columns: 1fr; }
  .flashcard { padding: 22px; }
  .fc-word { font-size: 40px; }
  .dictation-card { padding: 22px; }
  .answer-area { flex-direction: column; }
  .setup-footer { flex-direction: column; align-items: stretch; }
  .setup-footer .row .btn { flex: 1; }
}
</style>
