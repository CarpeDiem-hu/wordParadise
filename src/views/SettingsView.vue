<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { useSettingsStore } from '../stores/settings'
import { useWordStore } from '../stores/words'
import { useProgressStore } from '../stores/progress'
import { GRADE_LABELS, ALL_GRADES } from '../data/textbook'
import { exportToFile, importFromFile } from '../utils/storage'
import { showConfirm } from '../utils/confirm'
import { isSpeechSupported, speak, stopSpeak, getVoices, subscribeVoices } from '../utils/speech'

const settings = useSettingsStore()
const wordStore = useWordStore()
const progress = useProgressStore()
const toast = ref('')
const fileInput = ref(null)

const accents = [
  { value: 'en-US', label: '美音（en-US）' },
  { value: 'en-GB', label: '英音（en-GB）' },
  { value: 'en-AU', label: '澳音（en-AU）' },
  { value: 'en-CA', label: '加音（en-CA）' }
]
const englishVoices = ref([])
const sampleText = ref('Hello! My name is Lily. Nice to meet you.')
const previewing = ref(false)
let previewToken = 0
let unsubscribeVoices = null

function refreshVoices(list) {
  englishVoices.value = list.filter((v) => v.lang.toLowerCase().startsWith('en'))
}

onMounted(() => {
  unsubscribeVoices = subscribeVoices(refreshVoices)
  refreshVoices(getVoices())
})
onUnmounted(() => {
  previewToken++
  unsubscribeVoices?.()
  stopSpeak()
})

function preview() {
  if (!sampleText.value.trim()) return
  if (previewing.value) {
    previewToken++
    stopSpeak()
    previewing.value = false
    return
  }
  const token = ++previewToken
  stopSpeak()
  previewing.value = true
  const done = () => { if (token === previewToken) previewing.value = false }
  speak(sampleText.value, { onend: done, onerror: done })
}

function notify(msg) {
  toast.value = msg
  setTimeout(() => { if (toast.value === msg) toast.value = '' }, 2400)
}

async function onImport(e) {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    await importFromFile(file)
    notify('导入成功，正在刷新…')
    setTimeout(() => window.location.reload(), 800)
  } catch (err) {
    notify('导入失败：文件格式不正确')
  }
  e.target.value = ''
}

async function resetWords() {
  if (!await showConfirm('确定恢复为内置课本词库吗？你添加的课外单词和批量导入的单词将被删除。', { title: '恢复课本词库', danger: true, confirmText: '恢复' })) return
  wordStore.resetToTextbook()
  notify('词库已恢复为课本单词')
}

async function resetProgress() {
  if (!await showConfirm('确定清空所有学习记录吗？掌握状态、积分和徽章都会归零，此操作不可撤销。', { title: '清空学习记录', danger: true, confirmText: '清空' })) return
  progress.resetProgress()
  notify('学习记录已清空')
}
</script>

<template>
  <div class="page settings-page">
    <div class="page-head">
      <div>
        <h1 class="page-title">设置</h1>
        <p class="page-subtitle">调整发音与学习偏好，管理本地数据</p>
      </div>
    </div>

    <div class="settings-grid">
      <!-- 发音配置 -->
      <section class="card">
        <div class="card-title">
          <AppIcon name="speaker" :size="18" /> 发音配置
          <span class="spacer"></span>
          <button class="btn btn-sm btn-ghost" @click="settings.resetSpeech(); stopSpeak()"><AppIcon name="refresh" :size="13" /> 恢复默认</button>
        </div>
        <p class="small muted" style="margin:-6px 0 12px">这里的设置会应用到全站：单词、例句、默写听音和文章朗读。</p>

        <div class="setting-row">
          <div><strong>朗读口音</strong><p class="small muted">选择美音、英音等</p></div>
          <select :value="settings.accent" class="select small-input" @change="settings.setAccent($event.target.value)">
            <option v-for="a in accents" :key="a.value" :value="a.value">{{ a.label }}</option>
          </select>
        </div>
        <div class="setting-row">
          <div><strong>具体语音</strong><p class="small muted">优先使用系统安装的语音</p></div>
          <select v-model="settings.voiceURI" class="select small-input">
            <option value="">自动匹配</option>
            <option v-for="v in englishVoices" :key="v.voiceURI" :value="v.voiceURI">{{ v.name }} · {{ v.lang }}</option>
          </select>
        </div>
        <div class="setting-row">
          <div><strong>语速</strong><p class="small muted">0.4 慢 — 1.5 快</p></div>
          <div class="range-wrap">
            <input type="range" min="0.4" max="1.5" step="0.05" :value="settings.rate" @input="settings.setRate($event.target.value)" />
            <span class="chip chip-purple">{{ Number(settings.rate).toFixed(2) }}x</span>
          </div>
        </div>
        <div class="setting-row">
          <div><strong>音调</strong><p class="small muted">1 为原声，越大越高</p></div>
          <div class="range-wrap">
            <input type="range" min="0.5" max="1.5" step="0.05" :value="settings.pitch" @input="settings.setPitch($event.target.value)" />
            <span class="chip chip-orange">{{ Number(settings.pitch).toFixed(2) }}</span>
          </div>
        </div>
        <div class="setting-row">
          <div><strong>音量</strong><p class="small muted">0 静音 — 1 最大</p></div>
          <div class="range-wrap">
            <input type="range" min="0" max="1" step="0.05" :value="settings.volume" @input="settings.setVolume($event.target.value)" />
            <span class="chip chip-green">{{ Math.round(settings.volume * 100) }}%</span>
          </div>
        </div>
        <div class="setting-row">
          <div><strong>自动发音</strong><p class="small muted">学习卡片出现时自动朗读单词</p></div>
          <button class="switch" :class="{ on: settings.autoPlay }" @click="settings.autoPlay = !settings.autoPlay"><span></span></button>
        </div>

        <div class="preview-box">
          <label class="tiny muted">试听效果</label>
          <input v-model="sampleText" class="input" placeholder="输入一段英文试听" />
          <div class="row" style="margin-top:10px">
            <button class="btn btn-primary btn-sm" :disabled="!sampleText.trim() || !isSpeechSupported()" @click="preview">
              <AppIcon :name="previewing ? 'close' : 'play'" :size="14" /> {{ previewing ? '停止' : '试听' }}
            </button>
            <span class="tiny muted">当前：{{ settings.accent }} · {{ settings.voiceURI ? englishVoices.find(v => v.voiceURI === settings.voiceURI)?.name || '指定语音' : '自动语音' }}</span>
          </div>
        </div>
      </section>

      <!-- 学习偏好 -->
      <section class="card">
        <div class="card-title"><AppIcon name="settings" :size="18" /> 学习偏好</div>
        <div class="setting-row">
          <div><strong>每日学习目标</strong><p class="small muted">学习 + 默写的总次数</p></div>
          <input v-model.number="settings.dailyGoal" type="number" min="5" max="200" class="input small-input" />
        </div>
        <div class="setting-row">
          <div><strong>掌握标准</strong><p class="small muted">默写连续答对几次算掌握</p></div>
          <select v-model.number="settings.masterThreshold" class="select small-input"><option :value="2">2 次</option><option :value="3">3 次</option><option :value="5">5 次</option></select>
        </div>
        <div class="setting-row">
          <div><strong>默认学习年级</strong><p class="small muted">新建单词和学习的默认年级</p></div>
          <select v-model.number="settings.selectedGrade" class="select small-input"><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select>
        </div>
      </section>

      <section class="card">
        <div class="card-title"><AppIcon name="folder" :size="18" /> 数据管理</div>
        <p class="small muted" style="margin:-6px 0 16px">所有数据都保存在这台设备的浏览器本地，不会上传到任何服务器。</p>
        <div class="data-actions">
          <button class="data-btn" @click="exportToFile"><span class="data-icon blue"><AppIcon name="download" :size="20" /></span><div><strong>备份全部数据</strong><small>导出 JSON 文件，包含词库与学习记录</small></div></button>
          <button class="data-btn" @click="fileInput?.click()"><span class="data-icon green"><AppIcon name="upload" :size="20" /></span><div><strong>恢复备份</strong><small>从之前导出的 JSON 文件恢复</small></div></button>
          <input ref="fileInput" type="file" accept=".json" hidden @change="onImport" />
          <button class="data-btn" @click="resetWords"><span class="data-icon orange"><AppIcon name="book" :size="20" /></span><div><strong>恢复课本词库</strong><small>删除课外添加和导入的单词</small></div></button>
          <button class="data-btn danger" @click="resetProgress"><span class="data-icon red"><AppIcon name="trash" :size="20" /></span><div><strong>清空学习记录</strong><small>掌握状态、积分、徽章全部归零</small></div></button>
        </div>
      </section>

      <section class="card">
        <div class="card-title"><AppIcon name="info" :size="18" /> 使用说明</div>
        <ol class="help-list">
          <li><b>添加课本单词：</b>「单词管理」中内置了 1–9 年级课本词库，可直接使用。</li>
          <li><b>收集课外单词：</b>在「单词管理」中手动添加，或用「批量导入」按年级上传。</li>
          <li><b>完成学习闭环：</b>在「学习默写」中先背再默写，默写连续答对即标记为已掌握。</li>
          <li><b>换着法记忆：</b>「游戏乐园」提供配对消消乐、听音辨词、拼写闯关和记忆翻牌。</li>
          <li><b>听音学习：</b>「朗读跟读」可朗读句子、文章或任意粘贴的英文文本。</li>
          <li><b>发音配置：</b>可切换口音、指定系统语音，并调整语速、音调和音量。</li>
        </ol>
        <div class="status-box">
          <span class="chip" :class="isSpeechSupported() ? 'chip-green' : 'chip-red'">
            <AppIcon name="speaker" :size="14" /> 语音朗读：{{ isSpeechSupported() ? '可用' : '不可用' }}
          </span>
          <span class="chip chip-purple"><AppIcon name="book" :size="14" /> 词库 {{ wordStore.total }} 词</span>
          <span class="chip chip-gray"><AppIcon name="globe" :size="14" /> 可用英语语音 {{ englishVoices.length }} 个</span>
        </div>
        <p class="tiny muted">提示：语音朗读使用浏览器内置能力，建议使用 Chrome、Edge 等浏览器以获得最佳效果。部分语音需要系统安装相应语言包。</p>
      </section>
    </div>

    <div v-if="toast" class="toast"><AppIcon name="check" :size="16" /> {{ toast }}</div>
  </div>
</template>

<style scoped>
.settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: start; }
.settings-grid > :last-child { grid-column: 1 / -1; }
.setting-row { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 11px 0; border-bottom: 1px solid #f2f5fb; }
.setting-row:last-of-type { border-bottom: none; }
.setting-row strong { font-size: 14px; }
.setting-row p { margin: 3px 0 0; }
.range-wrap { display: flex; align-items: center; gap: 10px; }
.range-wrap input { width: 135px; accent-color: var(--primary); }
.small-input { width: 130px; }
.switch { width: 46px; height: 26px; border-radius: 99px; border: none; background: #dce3f0; padding: 3px; transition: .2s; flex: 0 0 46px; }
.switch span { display: block; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,.15); transition: .2s; }
.switch.on { background: var(--primary); }
.switch.on span { transform: translateX(20px); }
.preview-box { margin-top: 14px; padding: 14px; border-radius: 14px; background: linear-gradient(110deg, #f0f4ff, #f7f2ff); border: 1px dashed #cbd6ff; }
.preview-box .input { background: #fff; }
.data-actions { display: flex; flex-direction: column; gap: 10px; }
.data-btn { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; background: #fbfcff; border: 1px solid var(--border); border-radius: 14px; padding: 12px; transition: .15s; }
.data-btn:hover { border-color: var(--primary); background: #fff; }
.data-btn.danger:hover { border-color: var(--red); }
.data-btn strong { display: block; font-size: 13px; }
.data-btn small { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; }
.data-icon { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; flex: 0 0 40px; }
.data-icon.blue { background: var(--primary-soft); color: var(--primary); } .data-icon.green { background: var(--green-soft); color: var(--green); } .data-icon.orange { background: var(--orange-soft); color: var(--orange); } .data-icon.red { background: var(--red-soft); color: var(--red); }
.help-list { padding-left: 20px; margin: 0 0 16px; }
.help-list li { font-size: 13px; line-height: 1.9; color: #5d6788; }
.status-box { display: flex; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
.toast { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: var(--text); color: #fff; padding: 11px 20px; border-radius: 12px; font-size: 13px; font-weight: 800; z-index: 200; display: flex; align-items: center; gap: 8px; box-shadow: var(--shadow-lg); }
@media (max-width: 860px) { .settings-grid { grid-template-columns: 1fr; } .settings-grid > :last-child { grid-column: auto; } .setting-row { flex-wrap: wrap; } .small-input { width: 100%; } }
@media (max-width: 860px), (pointer: coarse) {
  .setting-row .switch { width: 52px; height: 32px; flex-basis: 52px; }
  .setting-row .switch span { width: 26px; height: 26px; }
}
</style>
