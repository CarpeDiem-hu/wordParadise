<script setup>
import { computed, onUnmounted, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { sentences, articles } from '../data/reading'
import { useSettingsStore } from '../stores/settings'
import { GRADE_LABELS, ALL_GRADES } from '../data/textbook'
import { speak, speakArticle, stopSpeak, isSpeechSupported } from '../utils/speech'

const settings = useSettingsStore()
const tab = ref('sentence')
const grade = ref('all')
const customText = ref('')
const playingArticle = ref(null)
const currentSentence = ref('')
const playingId = ref(null)
let stopFn = null

const filteredSentences = computed(() => grade.value === 'all' ? sentences : sentences.filter((s) => Number(s.grade) === Number(grade.value)))
const filteredArticles = computed(() => grade.value === 'all' ? articles : articles.filter((a) => Number(a.grade) <= Number(grade.value)))

function splitArticle(text) {
  return String(text).split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean)
}

function playSentence(s) {
  stopAll()
  playingId.value = s.id
  speak(s.text, { rate: settings.rate, onend: () => { playingId.value = null }, onerror: () => { playingId.value = null } })
}

function playArticle(a) {
  stopAll()
  playingArticle.value = a.id
  stopFn = speakArticle(
    a.text,
    { rate: settings.rate, onend: () => { playingArticle.value = null; currentSentence.value = '' } },
    (sentence) => { currentSentence.value = sentence }
  )
}

function playCustom() {
  stopAll()
  playingId.value = 'custom'
  speak(customText.value, { rate: settings.rate, onend: () => { playingId.value = null } })
}

function stopAll() {
  stopFn?.()
  stopSpeak()
  stopFn = null
  playingArticle.value = null
  playingId.value = null
  currentSentence.value = ''
}

onUnmounted(stopAll)
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">朗读跟读</h1>
        <p class="page-subtitle">学英语第一步就是听：单词、句子、文章都能读给你听</p>
      </div>
      <span v-if="!isSpeechSupported()" class="chip chip-red">当前浏览器不支持语音朗读</span>
    </div>

    <div class="toolbar card">
      <div class="tabs">
        <button class="tab" :class="{ active: tab === 'sentence' }" @click="stopAll(); tab = 'sentence'"><AppIcon name="mic" :size="15" /> 句子跟读</button>
        <button class="tab" :class="{ active: tab === 'article' }" @click="stopAll(); tab = 'article'"><AppIcon name="book" :size="15" /> 文章朗读</button>
        <button class="tab" :class="{ active: tab === 'custom' }" @click="stopAll(); tab = 'custom'"><AppIcon name="pencil" :size="15" /> 自定义文本</button>
      </div>
      <span class="spacer"></span>
      <select v-model="grade" class="select" style="max-width:150px"><option value="all">全部年级</option><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select>
      <router-link to="/settings" class="btn btn-ghost btn-sm"><AppIcon name="speaker" :size="14" /> 发音设置</router-link>
      <button v-if="playingId || playingArticle" class="btn btn-danger btn-sm" @click="stopAll"><AppIcon name="close" :size="14" /> 停止朗读</button>
    </div>

    <!-- 句子 -->
    <div v-if="tab === 'sentence'" class="sentence-list">
      <div v-for="s in filteredSentences" :key="s.id" class="sentence-card card" :class="{ playing: playingId === s.id }">
        <button class="round-play" @click="playSentence(s)"><AppIcon :name="playingId === s.id ? 'close' : 'speaker'" :size="20" /></button>
        <div class="sentence-body">
          <div class="row"><strong class="sentence-text">{{ s.text }}</strong><span class="chip chip-purple">{{ GRADE_LABELS[s.grade] }}</span></div>
          <p class="muted small">{{ s.cn }}</p>
        </div>
        <span class="chip chip-gray">{{ s.topic }}</span>
      </div>
      <div v-if="!filteredSentences.length" class="empty"><p class="empty-title">该年级暂无句子</p></div>
    </div>

    <!-- 文章 -->
    <div v-else-if="tab === 'article'" class="article-grid">
      <article v-for="a in filteredArticles" :key="a.id" class="card article-card" :class="{ playing: playingArticle === a.id }">
        <div class="article-head">
          <div>
            <h2>{{ a.title }}</h2>
            <p class="muted small">{{ a.titleCn }} · {{ GRADE_LABELS[a.grade] }}</p>
          </div>
          <button class="btn btn-sm" :class="playingArticle === a.id ? 'btn-danger' : 'btn-primary'" @click="playingArticle === a.id ? stopAll() : playArticle(a)">
            <AppIcon :name="playingArticle === a.id ? 'close' : 'play'" :size="14" /> {{ playingArticle === a.id ? '停止' : '朗读全文' }}
          </button>
        </div>
        <div class="article-text">
          <span
            v-for="(part, i) in splitArticle(a.text)" :key="i"
            :class="{ active: playingArticle === a.id && currentSentence === part }"
          >{{ part }} </span>
        </div>
        <details class="translation"><summary>查看中文翻译</summary><p>{{ a.cn }}</p></details>
      </article>
      <div v-if="!filteredArticles.length" class="empty"><p class="empty-title">该年级暂无文章</p></div>
    </div>

    <!-- 自定义 -->
    <div v-else class="card custom-card">
      <div class="card-title"><AppIcon name="pencil" :size="18" /> 朗读任意英文内容</div>
      <p class="small muted">粘贴单词、句子或短文，点击朗读即可跟读。</p>
      <textarea v-model="customText" class="textarea" style="min-height:180px;font-size:15px" placeholder="在这里输入或粘贴英文内容，例如：Hello! My name is Lily. I like reading books."></textarea>
      <div class="row" style="margin-top:14px">
        <button class="btn btn-primary btn-lg" :disabled="!customText.trim()" @click="playCustom"><AppIcon name="speaker" :size="17" /> 开始朗读</button>
        <button class="btn btn-ghost" @click="stopAll"><AppIcon name="close" :size="16" /> 停止</button>
        <span class="spacer"></span>
        <span class="small muted">语速：{{ settings.rate }}（可在设置中调整）</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toolbar { display: flex; align-items: center; gap: 12px; padding: 12px 16px; margin-bottom: 18px; flex-wrap: wrap; }
.sentence-list { display: flex; flex-direction: column; gap: 10px; }
.sentence-card { display: flex; align-items: center; gap: 14px; padding: 16px 18px; transition: .15s; }
.sentence-card.playing { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(91,124,250,.1); }
.round-play { width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--primary-soft); color: var(--primary); display: grid; place-items: center; flex: 0 0 44px; }
.sentence-card.playing .round-play { background: var(--primary); color: #fff; }
.sentence-body { flex: 1; min-width: 0; }
.sentence-text { font-size: 16px; }
.sentence-body p { margin: 4px 0 0; }
.article-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: start; }
.article-card { transition: .15s; }
.article-card.playing { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(91,124,250,.1); }
.article-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.article-head h2 { margin: 0; font-size: 18px; font-weight: 900; }
.article-head p { margin: 3px 0 0; }
.article-text { line-height: 2; font-size: 14px; color: #4b5678; background: #f8faff; border-radius: 12px; padding: 14px; }
.article-text span { transition: .2s; border-radius: 4px; }
.article-text span.active { background: #fff0c2; color: #b47b00; font-weight: 800; padding: 2px 0; }
.translation { margin-top: 12px; font-size: 12px; color: var(--muted); }
.translation summary { cursor: pointer; font-weight: 800; }
.translation p { line-height: 1.8; }
.custom-card { max-width: 800px; }
@media (max-width: 860px) { .article-grid { grid-template-columns: 1fr; } .sentence-card { flex-wrap: wrap; } }
</style>
