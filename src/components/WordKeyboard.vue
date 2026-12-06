<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  inputClass: { type: String, default: '' },
  submitLabel: { type: String, default: '提交' },
  showSubmit: { type: Boolean, default: true },
  tone: { type: String, default: 'primary' } // primary | purple
})
const emit = defineEmits(['update:modelValue', 'submit'])

const inputEl = ref(null)
const kbPanel = ref(null)
const isMobile = ref(false)
const active = ref(false)
const shifted = ref(false)
const dismissed = ref(false)
const pressedKey = ref('')

const letters = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
]
const showKeyboard = computed(() => isMobile.value && active.value && !props.disabled && !dismissed.value)

let pressTimer = null
let scrollTimer = null
let correctTimer = null

// 键盘浮在页面上不占文档流，显示时临时撑高页面底部，否则输入框没有可滚动空间
let spaceUsers = 0
let savedBodyPad = ''
function addScrollSpace(px) {
  spaceUsers++
  if (spaceUsers === 1) {
    savedBodyPad = document.body.style.paddingBottom || ''
    document.body.style.paddingBottom = `${px}px`
  }
}
function removeScrollSpace() {
  spaceUsers = Math.max(0, spaceUsers - 1)
  if (spaceUsers === 0) document.body.style.paddingBottom = savedBodyPad
}

watch(showKeyboard, (show, was) => {
  if (show) {
    nextTick(() => addScrollSpace(Math.ceil(kbPanel.value?.getBoundingClientRect().height || 220) + 24))
  } else if (was) {
    removeScrollSpace()
  }
})

function checkMobile() {
  isMobile.value = (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) || window.innerWidth <= 860
}
onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})
onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
  clearTimeout(pressTimer)
  clearTimeout(scrollTimer)
  clearTimeout(correctTimer)
  removeScrollSpace()
})

// 等键盘滑入动画结束后再校正位置，避免测量到动画中的偏移
function focus() {
  const wasActive = active.value
  active.value = true
  dismissed.value = false
  if (document.activeElement !== inputEl.value) inputEl.value?.focus()
  clearTimeout(scrollTimer)
  clearTimeout(correctTimer)
  // 键盘与卡片入场动画（.22s / .35s）结束后再校正，避免测到动画中的坐标
  scrollTimer = setTimeout(ensureInputVisible, wasActive ? 60 : 400)
  correctTimer = setTimeout(ensureInputVisible, wasActive ? 260 : 620)
}
defineExpose({ focus })

// 把输入框滚动到键盘上方的可见区域（支持页面滚动与弹窗内滚动）
function ensureInputVisible() {
  const input = inputEl.value
  const panel = kbPanel.value
  if (!input || !panel || !showKeyboard.value) return
  const gap = 14
  const chain = []
  let el = input.parentElement
  while (el && el !== document.body) {
    const cs = getComputedStyle(el)
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight) chain.push(el)
    el = el.parentElement
  }
  chain.push(window)
  for (const container of chain) {
    const kbTop = panel.getBoundingClientRect().top
    const r = input.getBoundingClientRect()
    const limitBottom = container === window ? kbTop - gap : Math.min(container.getBoundingClientRect().bottom, kbTop - gap)
    const delta = Math.ceil(r.bottom - limitBottom)
    if (delta > 0) {
      if (container === window) window.scrollBy(0, delta)
      else container.scrollTop += delta
    }
  }
}

function onInput(e) {
  emit('update:modelValue', e.target.value)
}

// 按键按压反馈：高亮 + 字母气泡
function press(key, fn) {
  if (props.disabled) return
  pressedKey.value = key
  clearTimeout(pressTimer)
  pressTimer = setTimeout(() => { if (pressedKey.value === key) pressedKey.value = '' }, 150)
  fn()
  navigator.vibrate?.(6)
}

function type(ch) {
  emit('update:modelValue', props.modelValue + (shifted.value ? ch.toUpperCase() : ch))
  shifted.value = false
}

function backspace() {
  if (!props.modelValue.length) return
  emit('update:modelValue', props.modelValue.slice(0, -1))
}

function space() {
  emit('update:modelValue', props.modelValue + ' ')
}

function submit() {
  if (!props.modelValue.trim()) return
  emit('submit')
  shifted.value = false
}
</script>

<template>
  <div class="word-input-wrap">
    <input
      ref="inputEl" :value="modelValue" :class="inputClass" :placeholder="placeholder"
      :disabled="disabled" :readonly="isMobile" inputmode="none"
      autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
      @input="onInput" @focus="focus" @click="focus"
    />

    <Teleport to="body">
    <div v-if="showKeyboard" ref="kbPanel" class="kb-panel" :class="`kb-${tone}`">
      <div class="kb-top">
        <span class="kb-hint">自定义键盘 · 无联想输入</span>
        <button type="button" class="kb-close" @click="dismissed = true">收起</button>
      </div>

      <div v-for="(row, i) in letters" :key="i" class="kb-row" :class="{ 'kb-row-mid': i === 1 }">
        <button
          v-if="i === 2" type="button" class="kb-key kb-fn" :class="{ active: shifted, pressed: pressedKey === 'shift' }"
          @pointerdown.prevent="press('shift', () => { shifted = !shifted })"
        >⇧</button>
        <button
          v-for="ch in row" :key="ch" type="button" class="kb-key"
          :class="{ pressed: pressedKey === ch }"
          @pointerdown.prevent="press(ch, () => type(ch))"
        >
          <span v-if="pressedKey === ch" class="kb-pop">{{ shifted ? ch.toUpperCase() : ch }}</span>
          {{ shifted ? ch.toUpperCase() : ch }}
        </button>
        <button
          v-if="i === 2" type="button" class="kb-key kb-fn" :class="{ pressed: pressedKey === 'back' }"
          @pointerdown.prevent="press('back', backspace)"
        >⌫</button>
      </div>

      <div class="kb-row">
        <button
          type="button" class="kb-key kb-fn kb-space" :class="{ 'kb-space-full': !showSubmit, pressed: pressedKey === 'space' }"
          @pointerdown.prevent="press('space', space)"
        >空格</button>
        <button
          v-if="showSubmit" type="button" class="kb-submit" :class="{ pressed: pressedKey === 'submit' }"
          :disabled="!modelValue.trim() || disabled" @pointerdown.prevent="press('submit', submit)"
        >{{ submitLabel }}</button>
      </div>
    </div>
    </Teleport>
  </div>
</template>

<style scoped>
.word-input-wrap { flex: 1; min-width: 0; display: flex; }
.word-input-wrap > input { width: 100%; }

.kb-panel {
  position: fixed; left: 0; right: 0; bottom: calc(64px + env(safe-area-inset-bottom));
  max-width: 540px; margin: 0 auto; z-index: 110;
  padding: 9px 10px calc(9px + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(255,255,255,.98), #f2f6ff);
  border-top: 1px solid var(--border);
  border-radius: 20px 20px 0 0;
  box-shadow: 0 -12px 36px rgba(60, 80, 160, .18);
  animation: kb-up .22s ease both;
}
.kb-top { display: flex; align-items: center; justify-content: space-between; padding: 0 6px 8px; }
.kb-hint { font-size: 11px; font-weight: 800; color: var(--muted); }
.kb-close { border: none; background: transparent; color: var(--primary); font-size: 12px; font-weight: 900; padding: 4px 8px; }
.kb-row { display: flex; justify-content: center; gap: 5px; margin-bottom: 6px; }
.kb-row:last-child { margin-bottom: 0; }
.kb-row-mid { padding: 0 5%; }

.kb-key {
  position: relative;
  flex: 1 1 0; min-width: 0; max-width: 44px; height: 40px;
  display: flex; align-items: center; justify-content: center; padding: 0; line-height: 1;
  border: 1px solid #e1e8f9; border-radius: 10px;
  background: #fff; color: var(--text); font-size: 16px; font-weight: 800;
  box-shadow: 0 2px 0 #d9e1f4, 0 4px 8px rgba(70, 95, 180, .07);
  transition: transform .08s ease, box-shadow .08s ease, background .15s ease;
}
.kb-key.pressed { transform: translateY(2px) scale(.95); box-shadow: 0 0 0 #d9e1f4; background: var(--primary-soft); }
.kb-key.kb-fn { flex: 1.4 1 0; max-width: 58px; background: #e9eefb; font-size: 15px; }
.kb-key.kb-fn.active { background: var(--primary); border-color: var(--primary); color: #fff; }
.kb-key.kb-fn.active.pressed { background: var(--primary-dark); }
.kb-key.kb-space { flex: 4 1 0; max-width: none; font-size: 13px; }
.kb-key.kb-space-full { flex: 1 1 0; }

/* 字母按压气泡 */
.kb-pop {
  position: absolute; left: 50%; top: -4px; transform: translate(-50%, -100%);
  min-width: 36px; height: 42px; padding: 0 7px; border-radius: 11px;
  background: var(--text); color: #fff; font-size: 19px; font-weight: 900;
  display: grid; place-items: center; box-shadow: 0 10px 20px rgba(28, 38, 70, .32);
  pointer-events: none; animation: kb-pop .15s ease both;
}
@keyframes kb-pop { from { transform: translate(-50%, -80%) scale(.8); opacity: .4; } to { transform: translate(-50%, -100%) scale(1); opacity: 1; } }

.kb-submit {
  flex: 2.2 1 0; max-width: 140px; height: 40px; border: none; border-radius: 11px;
  display: flex; align-items: center; justify-content: center; padding: 0; line-height: 1;
  background: linear-gradient(135deg, var(--primary), #8aa2ff); color: #fff;
  font-size: 14px; font-weight: 900; box-shadow: 0 4px 12px rgba(91, 124, 250, .3);
  transition: transform .08s ease;
}
.kb-submit:disabled { opacity: .45; box-shadow: none; }
.kb-submit.pressed { transform: translateY(1px); }
.kb-purple .kb-key.pressed { background: var(--purple-soft); }
.kb-purple .kb-key.kb-fn.active { background: var(--purple); border-color: var(--purple); }
.kb-purple .kb-key.kb-fn.active.pressed { background: #8a3fd0; }
.kb-purple .kb-pop { background: #5b2d8a; }
.kb-purple .kb-submit { background: linear-gradient(135deg, var(--purple), #c58cf3); box-shadow: 0 4px 12px rgba(165, 94, 234, .3); }
.kb-purple .kb-close { color: var(--purple); }

@keyframes kb-up { from { transform: translateY(100%); opacity: .5; } to { transform: none; opacity: 1; } }

@media (max-width: 360px) {
  .kb-row { gap: 4px; }
  .kb-key { height: 36px; font-size: 15px; border-radius: 8px; }
  .kb-pop { height: 38px; min-width: 32px; font-size: 17px; }
  .kb-submit { height: 36px; font-size: 13px; }
}
</style>
