<script setup>
import { computed, ref, watch } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import WordKeyboard from '../components/WordKeyboard.vue'
import { useWordStore } from '../stores/words'
import { useProgressStore } from '../stores/progress'
import { GRADE_LABELS, ALL_GRADES } from '../data/textbook'
import { speak } from '../utils/speech'
import { showConfirm } from '../utils/confirm'
import { useSettingsStore } from '../stores/settings'

const wordStore = useWordStore()
const progress = useProgressStore()
const settings = useSettingsStore()

const keyword = ref('')
const gradeFilter = ref('all')
const statusFilter = ref('all')
const sourceFilter = ref('all')
const page = ref(1)
const pageSize = 12
const selected = ref([])
const toast = ref('')

const showEditor = ref(false)
const editingId = ref(null)
const form = ref(emptyForm())

const showImport = ref(false)
const importText = ref('')
const importGrade = ref(3)
const importFile = ref(null)

function emptyForm() {
  return { word: '', phonetic: '', meaning: '', example: '', exampleCn: '', grade: settings.selectedGrade, unit: '课外' }
}

const statusLabel = { new: '未学习', learning: '学习中', mastered: '已掌握' }
const statusClass = { new: 'chip-gray', learning: 'chip-orange', mastered: 'chip-green' }

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return wordStore.words.filter((w) => {
    if (kw && !`${w.word} ${w.meaning} ${w.phonetic}`.toLowerCase().includes(kw)) return false
    if (gradeFilter.value !== 'all' && Number(w.grade) !== Number(gradeFilter.value)) return false
    if (sourceFilter.value !== 'all' && (w.source || 'custom') !== sourceFilter.value) return false
    if (statusFilter.value !== 'all' && progress.statusOf(w.id) !== statusFilter.value) return false
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

watch([keyword, gradeFilter, statusFilter, sourceFilter], () => { page.value = 1 })

function notify(msg) {
  toast.value = msg
  setTimeout(() => { if (toast.value === msg) toast.value = '' }, 2400)
}

function openAdd() {
  editingId.value = null
  form.value = emptyForm()
  showEditor.value = true
}

function openEdit(w) {
  editingId.value = w.id
  form.value = {
    word: w.word, phonetic: w.phonetic || '', meaning: w.meaning,
    example: w.example || '', exampleCn: w.exampleCn || '',
    grade: Number(w.grade), unit: w.unit || ''
  }
  showEditor.value = true
}

function submitForm() {
  if (!form.value.word.trim() || !form.value.meaning.trim()) {
    notify('请填写单词和释义')
    return
  }
  if (editingId.value) {
    wordStore.updateWord(editingId.value, form.value)
    notify('已更新单词')
  } else {
    wordStore.addWord({ ...form.value, source: 'custom' })
    notify('已添加单词')
  }
  showEditor.value = false
}

async function removeOne(w) {
  if (!await showConfirm(`确定删除单词「${w.word}」吗？此操作不可撤销。`, { title: '删除单词', danger: true, confirmText: '删除' })) return
  wordStore.removeWord(w.id)
  selected.value = selected.value.filter((id) => id !== w.id)
  notify('已删除')
}

async function removeSelected() {
  if (!selected.value.length) return
  if (!await showConfirm(`确定删除选中的 ${selected.value.length} 个单词吗？此操作不可撤销。`, { title: '批量删除', danger: true, confirmText: '删除' })) return
  wordStore.removeWords(selected.value)
  selected.value = []
  notify('批量删除完成')
}

function toggleAll() {
  const ids = paged.value.map((w) => w.id)
  if (ids.every((id) => selected.value.includes(id))) {
    selected.value = selected.value.filter((id) => !ids.includes(id))
  } else {
    selected.value = [...new Set([...selected.value, ...ids])]
  }
}

// 解析单行：支持制表符分隔，或标准 CSV（引号内的逗号不会被切开）
function splitImportLine(line) {
  if (line.includes('\t')) return line.split('\t').map((s) => s.trim())
  const cells = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') { cur += '"'; i++ }
      else quoted = !quoted
    } else if ((ch === ',' || ch === '，') && !quoted) {
      cells.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  cells.push(cur.trim())
  return cells
}

function parseImport(text) {
  const trimmed = text.trim()
  if (!trimmed) return []
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed)
      if (Array.isArray(arr)) return arr
    } catch (e) { /* 尝试按行解析 */ }
  }
  return trimmed.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    .map(splitImportLine)
    // 跳过模板表头行，避免把「单词 / 音标」当成词条导入
    .filter((cells) => {
      const first = String(cells[0] ?? '').trim().toLowerCase()
      const second = String(cells[1] ?? '').trim().toLowerCase()
      const isHeader = (first === '单词' || first === 'word') &&
        (second === '音标' || second === 'phonetic' || second === '释义' || second === 'meaning')
      return !isHeader
    })
}

function downloadFile(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const TEMPLATE_ROWS = [
  ['apple', '/ˈæpl/', '苹果', 'I have an apple.', '我有一个苹果。', 3, '水果'],
  ['banana', '/bəˈnɑːnə/', '香蕉', 'The banana is yellow.', '香蕉是黄色的。', 3, '水果'],
  ['hello', '/həˈləʊ/', '你好', 'Hello! I am Lily.', '你好！我是莉莉。', 1, '问候']
]

function downloadTemplate(format) {
  if (format === 'json') {
    const data = TEMPLATE_ROWS.map(([word, phonetic, meaning, example, exampleCn, grade, unit]) => ({
      word, phonetic, meaning, example, exampleCn, grade, unit
    }))
    downloadFile(JSON.stringify(data, null, 2), '单词导入模板.json', 'application/json;charset=utf-8')
  } else {
    const header = ['单词', '音标', '释义', '例句', '例句翻译', '年级', '单元']
    const csv = '\uFEFF' + [header, ...TEMPLATE_ROWS]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    downloadFile(csv, '单词导入模板.csv', 'text/csv;charset=utf-8')
  }
  notify('模板已下载，填好后上传即可')
}

async function onFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  importText.value = await file.text()
  notify('文件已读取，请检查内容')
}

function doImport() {
  const list = parseImport(importText.value)
  if (!list.length) { notify('没有可导入的内容'); return }
  const count = wordStore.importWords(list, importGrade.value, 'import')
  notify(`成功导入 ${count} 个单词（重复已跳过）`)
  showImport.value = false
  importText.value = ''
  importFile.value = null
  gradeFilter.value = 'all'
}

function exportCsv() {
  const rows = [['单词', '音标', '释义', '例句', '例句翻译', '年级', '单元']]
  wordStore.words.forEach((w) => rows.push([
    w.word, w.phonetic || '', w.meaning, w.example || '', w.exampleCn || '', w.grade, w.unit || ''
  ]))
  const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `单词乐园词库-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
  notify('词库已导出')
}
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">单词管理平台</h1>
        <p class="page-subtitle">课本单词 + 课外收集，统一管理你的每一个单词</p>
      </div>
      <div class="row">
        <button class="btn btn-ghost" @click="exportCsv"><AppIcon name="download" :size="16" /> 导出词库</button>
        <button class="btn btn-ghost" @click="showImport = true"><AppIcon name="upload" :size="16" /> 批量导入</button>
        <button class="btn btn-primary" @click="openAdd"><AppIcon name="plus" :size="16" /> 添加单词</button>
      </div>
    </div>

    <!-- 概览 -->
    <div class="overview-row">
      <div class="overview-item"><span class="ov-num blue">{{ wordStore.total }}</span><span>全部单词</span></div>
      <div class="overview-item"><span class="ov-num purple">{{ wordStore.grades.length }}</span><span>覆盖年级</span></div>
      <div class="overview-item"><span class="ov-num orange">{{ wordStore.customCount }}</span><span>课外收集</span></div>
      <div class="overview-item"><span class="ov-num green">{{ progress.stats.mastered }}</span><span>已掌握</span></div>
    </div>

    <!-- 筛选 -->
    <section class="card filter-card">
      <div class="filter-grid">
        <div class="field">
          <label>搜索单词 / 释义</label>
          <div style="position:relative">
            <AppIcon name="search" :size="16" style="position:absolute;left:12px;top:12px;color:var(--muted)" />
            <input v-model="keyword" class="input" style="padding-left:36px" placeholder="例如：apple 或 苹果" />
          </div>
        </div>
        <div class="field">
          <label>年级</label>
          <select v-model="gradeFilter" class="select">
            <option value="all">全部年级</option>
            <option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option>
          </select>
        </div>
        <div class="field">
          <label>掌握状态</label>
          <select v-model="statusFilter" class="select">
            <option value="all">全部状态</option>
            <option value="new">未学习</option>
            <option value="learning">学习中</option>
            <option value="mastered">已掌握</option>
          </select>
        </div>
        <div class="field">
          <label>来源</label>
          <select v-model="sourceFilter" class="select">
            <option value="all">全部来源</option>
            <option value="textbook">课本词库</option>
            <option value="custom">课外收集</option>
            <option value="import">批量导入</option>
          </select>
        </div>
      </div>
      <div class="row" style="margin-top:12px">
        <span class="small muted">共找到 <b>{{ filtered.length }}</b> 个单词</span>
        <span class="spacer"></span>
        <button v-if="selected.length" class="btn btn-danger btn-sm" @click="removeSelected"><AppIcon name="trash" :size="14" /> 删除选中 {{ selected.length }}</button>
      </div>
    </section>

    <!-- 单词列表 -->
    <section class="card" style="padding:0;overflow:hidden">
      <div class="table-head">
        <label class="check-wrap"><input type="checkbox" :checked="paged.length > 0 && paged.every(w => selected.includes(w.id))" @change="toggleAll" /><span></span></label>
        <span>单词 / 音标</span><span>释义</span><span>例句</span><span>年级</span><span>状态</span><span>操作</span>
      </div>

      <div v-if="paged.length" v-for="w in paged" :key="w.id" class="table-row">
        <label class="check-wrap"><input type="checkbox" :value="w.id" v-model="selected" /><span></span></label>
        <div class="cell-word">
          <div class="word-main">
            <strong>{{ w.word }}</strong>
            <button class="speak-btn" @click="speak(w.word, { rate: settings.rate })" title="朗读"><AppIcon name="speaker" :size="15" /></button>
          </div>
          <small class="muted">{{ w.phonetic || '—' }}</small>
        </div>
        <div class="cell-meaning">{{ w.meaning }}<small class="muted" v-if="w.unit">· {{ w.unit }}</small></div>
        <div class="cell-example">
          <span class="example-text">{{ w.example || '—' }}</span>
          <small v-if="w.exampleCn" class="muted">{{ w.exampleCn }}</small>
        </div>
        <div><span class="chip chip-purple">{{ GRADE_LABELS[w.grade] || (w.grade + '年级') }}</span></div>
        <div><span class="chip" :class="statusClass[progress.statusOf(w.id)]">{{ statusLabel[progress.statusOf(w.id)] }}</span></div>
        <div class="cell-actions">
          <button class="btn btn-icon btn-sm btn-ghost" @click="openEdit(w)" title="编辑"><AppIcon name="edit" :size="20" /></button>
          <button class="btn btn-icon btn-sm btn-danger" @click="removeOne(w)" title="删除"><AppIcon name="trash" :size="20" /></button>
        </div>
      </div>

      <div v-if="!paged.length" class="empty">
        <div class="empty-icon"><AppIcon name="search" :size="44" /></div>
        <p class="empty-title">没有找到匹配的单词</p>
        <p class="small">试试调整筛选条件，或者添加新单词</p>
      </div>
    </section>

    <!-- 分页 -->
    <div class="pagination" v-if="totalPages > 1">
      <button class="btn btn-sm btn-ghost" :disabled="page === 1" @click="page--"><AppIcon name="back" :size="15" /> 上一页</button>
      <span class="small muted">{{ page }} / {{ totalPages }}</span>
      <button class="btn btn-sm btn-ghost" :disabled="page === totalPages" @click="page++">下一页 <AppIcon name="chevron" :size="15" /></button>
    </div>

    <!-- 添加/编辑弹窗 -->
    <div v-if="showEditor" class="modal-mask" @click.self="showEditor = false">
      <div class="modal anim-pop">
        <div class="modal-head">
          <h3><AppIcon name="pencil" :size="19" /> {{ editingId ? '编辑单词' : '添加新单词' }}</h3>
          <button class="btn btn-icon btn-ghost" @click="showEditor = false"><AppIcon name="close" :size="17" /></button>
        </div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="field"><label>单词 *</label><WordKeyboard v-model="form.word" input-class="input" placeholder="例如 apple" :show-submit="false" /></div>
            <div class="field"><label>音标</label><input v-model="form.phonetic" class="input" placeholder="/ˈæpl/" /></div>
            <div class="field full"><label>中文释义 *</label><input v-model="form.meaning" class="input" placeholder="苹果" /></div>
            <div class="field full"><label>英文例句</label><input v-model="form.example" class="input" placeholder="I have an apple." /></div>
            <div class="field full"><label>例句翻译</label><input v-model="form.exampleCn" class="input" placeholder="我有一个苹果。" /></div>
            <div class="field"><label>所属年级 *</label><select v-model.number="form.grade" class="select"><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select></div>
            <div class="field"><label>单元 / 主题</label><input v-model="form.unit" class="input" placeholder="课外" /></div>
          </div>
          <div class="form-preview">
            <button class="btn btn-sm btn-ghost" @click="speak(form.word, { rate: settings.rate })"><AppIcon name="speaker" :size="15" /> 试听发音</button>
            <span class="small muted">保存后可在学习、默写和游戏中使用</span>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" @click="showEditor = false">取消</button>
          <button class="btn btn-primary" @click="submitForm"><AppIcon name="check" :size="16" /> 保存</button>
        </div>
      </div>
    </div>

    <!-- 批量导入弹窗 -->
    <div v-if="showImport" class="modal-mask" @click.self="showImport = false">
      <div class="modal anim-pop">
        <div class="modal-head">
          <h3><AppIcon name="upload" :size="19" /> 批量导入单词</h3>
          <button class="btn btn-icon btn-ghost" @click="showImport = false"><AppIcon name="close" :size="17" /></button>
        </div>
        <div class="modal-body">
          <div class="template-box">
            <div class="template-info">
              <AppIcon name="download" :size="20" />
              <div>
                <strong>没有模板？先下载一份</strong>
                <small>按示例填好后再上传，字段不会错位</small>
              </div>
            </div>
            <div class="template-actions">
              <button class="btn btn-sm btn-primary" @click="downloadTemplate('csv')"><AppIcon name="download" :size="14" /> CSV 模板</button>
              <button class="btn btn-sm btn-ghost" @click="downloadTemplate('json')"><AppIcon name="download" :size="14" /> JSON 模板</button>
            </div>
          </div>

          <div class="field" style="margin:16px 0 14px">
            <label>归属年级（模板中如果填了年级列，以模板为准）</label>
            <select v-model.number="importGrade" class="select"><option v-for="g in ALL_GRADES" :key="g" :value="g">{{ GRADE_LABELS[g] }}</option></select>
          </div>
          <div class="field">
            <label>粘贴单词内容（每行一个，逗号或制表符分隔）</label>
            <textarea v-model="importText" class="textarea" style="min-height:150px;font-family:monospace;font-size:12px" placeholder="apple, /ˈæpl/, 苹果, I have an apple., 我有一个苹果。&#10;banana, /bəˈnɑːnə/, 香蕉, The banana is yellow., 香蕉是黄色的。"></textarea>
          </div>
          <p class="tiny muted" style="line-height:1.6">
            字段顺序：<b>单词, 音标, 释义, 例句, 例句翻译, [年级], [单元]</b>。前 3 项必填，后 4 项可省略；也支持 JSON 数组。<br>
            例句里如果有逗号，请用英文双引号把整个例句包起来。支持上传 .csv / .txt / .json；同年级重复单词会自动跳过。
          </p>
          <label class="upload-btn">
            <AppIcon name="folder" :size="16" /> 选择本地文件
            <input type="file" accept=".csv,.txt,.json" @change="onFileChange" hidden />
          </label>
          <span v-if="importText" class="small muted" style="margin-left:10px">已读取 {{ parseImport(importText).length }} 条</span>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" @click="showImport = false">取消</button>
          <button class="btn btn-primary" @click="doImport"><AppIcon name="check" :size="16" /> 确认导入</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast"><AppIcon name="check" :size="16" /> {{ toast }}</div>
  </div>
</template>

<style scoped>
.overview-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 18px; }
.overview-item { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 15px 18px; display: flex; flex-direction: column; box-shadow: var(--shadow); }
.overview-item span:last-child { font-size: 12px; color: var(--muted); font-weight: 700; }
.ov-num { font-size: 24px; font-weight: 900; }
.ov-num.blue { color: var(--primary); } .ov-num.purple { color: var(--purple); } .ov-num.orange { color: var(--orange); } .ov-num.green { color: var(--green); }

.filter-card { padding: 18px; margin-bottom: 16px; }
.filter-grid { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 12px; }

.table-head, .table-row {
  display: grid; grid-template-columns: 36px 1.2fr 1fr 1.8fr .8fr .8fr 84px;
  gap: 10px; align-items: center; padding: 12px 18px;
}
.table-head { background: #f8faff; font-size: 12px; font-weight: 800; color: #8490ae; border-bottom: 1px solid var(--border); }
.table-row { border-bottom: 1px solid #f2f5fb; transition: background .15s; }
.table-row:hover { background: #fbfcff; }
.table-row:last-child { border-bottom: none; }
.check-wrap { display: flex; align-items: center; cursor: pointer; }
.check-wrap input { width: 16px; height: 16px; accent-color: var(--primary); cursor: pointer; }
.cell-word .word-main { display: flex; align-items: center; gap: 6px; }
.cell-word strong { font-size: 15px; font-weight: 900; }
.cell-word small { font-size: 11px; }
.speak-btn { border: none; background: var(--primary-soft); color: var(--primary); width: 24px; height: 24px; border-radius: 8px; display: grid; place-items: center; }
.speak-btn:hover { background: var(--primary); color: #fff; }
.cell-meaning { font-size: 13px; font-weight: 700; }
.cell-meaning small { display: block; font-size: 11px; font-weight: 600; margin-top: 2px; }
.cell-example { min-width: 0; }
.example-text { display: block; font-size: 12px; color: #5d6788; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cell-example small { display: block; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cell-actions { display: flex; gap: 5px; }
.pagination { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 18px; }

.modal-mask { position: fixed; inset: 0; background: rgba(28, 38, 70, .42); backdrop-filter: blur(4px); z-index: 100; display: grid; place-items: center; padding: 18px; }
.modal { width: min(600px, 100%); max-height: 90vh; overflow-y: auto; background: #fff; border-radius: 22px; box-shadow: var(--shadow-lg); }
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid var(--border); }
.modal-head h3 { margin: 0; font-size: 17px; font-weight: 900; display: flex; align-items: center; gap: 8px; }
.modal-body { padding: 22px 24px; }
.modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid var(--border); }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.form-grid .full { grid-column: 1 / -1; }
.form-preview { display: flex; align-items: center; gap: 12px; margin-top: 18px; padding: 12px; background: #f8faff; border-radius: 12px; }
.template-box { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px; border-radius: 14px; background: linear-gradient(110deg, #f0f4ff, #f7f2ff); border: 1px dashed #cbd6ff; flex-wrap: wrap; }
.template-info { display: flex; align-items: center; gap: 10px; color: var(--primary); }
.template-info strong { display: block; font-size: 13px; color: var(--text); }
.template-info small { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; }
.template-actions { display: flex; gap: 8px; }
.upload-btn { display: inline-flex; align-items: center; gap: 7px; margin-top: 12px; padding: 9px 14px; background: var(--primary-soft); color: var(--primary-dark); border-radius: 10px; font-size: 13px; font-weight: 800; cursor: pointer; }
.toast { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: var(--text); color: #fff; padding: 11px 20px; border-radius: 12px; font-size: 13px; font-weight: 800; z-index: 200; display: flex; align-items: center; gap: 8px; box-shadow: var(--shadow-lg); }

@media (max-width: 1000px) {
  .filter-grid { grid-template-columns: 1fr 1fr; }
  .table-head { display: none; }
  .table-row { grid-template-columns: 30px 1fr auto; gap: 8px; padding: 14px; }
  .table-row .cell-meaning { grid-column: 2; }
  .table-row .cell-example { grid-column: 2 / 4; }
  .table-row > div:nth-child(5), .table-row > div:nth-child(6) { grid-column: 2; }
  .cell-actions { grid-column: 3; grid-row: 1; }
}
@media (max-width: 600px) {
  .overview-row { grid-template-columns: 1fr 1fr; }
  .form-grid { grid-template-columns: 1fr; }
  .form-grid .full { grid-column: auto; }
}
@media (max-width: 860px), (pointer: coarse) {
  .check-wrap { min-width: 36px; min-height: 36px; justify-content: center; }
  .cell-word .speak-btn { width: 36px; height: 36px; border-radius: 10px; }
  /* 编辑/删除图标放大到易点、易辨认的尺寸 */
  .cell-actions { gap: 8px; }
  .cell-actions .btn.btn-icon { width: 44px; height: 44px; border-radius: 12px; }
  .cell-actions svg { width: 20px; height: 20px; }
}
@supports (height: 100dvh) {
  .modal { max-height: calc(100dvh - 36px); }
}
</style>
