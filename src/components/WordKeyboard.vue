<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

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
const isMobile = ref(false)
const active = ref(false)
const shifted = ref(false)
const dismissed = ref(false)

const letters = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
]
const showKeyboard = computed(() => isMobile.value && active.value && !props.disabled && !dismissed.value)

function checkMobile() {
  isMobile.value = (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) || window.innerWidth <= 860
}
onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})
onUnmounted(() => window.removeEventListener('resize', checkMobile))

function focus() {
  active.value = true
  dismissed.value = false
  if (document.activeElement !== inputEl.value) inputEl.value?.focus()
  if (showKeyboard.value) {
    nextTick(() => inputEl.value?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
  }
}
defineExpose({ focus })

function onInput(e) {
  emit('update:modelValue', e.target.value)
}

function type(ch) {
  if (props.disabled) return
  emit('update:modelValue', props.modelValue + (shifted.value ? ch.toUpperCase() : ch))
  shifted.value = false
  navigator.vibrate?.(8)
}

function backspace() {
  if (props.disabled || !props.modelValue.length) return
  emit('update:modelValue', props.modelValue.slice(0, -1))
  navigator.vibrate?.(8)
}

function space() {
  if (props.disabled) return
  emit('update:modelValue', props.modelValue + ' ')
}

function submit() {
  if (props.disabled || !props.modelValue.trim()) return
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
    <div v-if="showKeyboard" class="kb-panel" :class="`kb-${tone}`">
      <div class="kb-top">
        <span class="kb-hint">自定义键盘 · 无联想输入</span>
        <button class="kb-close" @click="dismissed = true">收起</button>
      </div>

      <div v-for="(row, i) in letters" :key="i" class="kb-row" :class="{ 'kb-row-mid': i === 1 }">
        <button v-if="i === 2" class="kb-key kb-fn" :class="{ active: shifted }" @click="shifted = !shifted">⇧</button>
        <button v-for="ch in row" :key="ch" class="kb-key" @click="type(ch)">{{ shifted ? ch.toUpperCase() : ch }}</button>
        <button v-if="i === 2" class="kb-key kb-fn" @click="backspace">⌫</button>
      </div>

      <div class="kb-row">
        <button class="kb-key kb-fn kb-space" :class="{ 'kb-space-full': !showSubmit }" @click="space">空格</button>
        <button v-if="showSubmit" class="kb-submit" :disabled="!modelValue.trim() || disabled" @click="submit">{{ submitLabel }}</button>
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
  flex: 1 1 0; min-width: 0; max-width: 44px; height: 40px;
  border: 1px solid #e1e8f9; border-radius: 10px;
  background: #fff; color: var(--text); font-size: 16px; font-weight: 800;
  box-shadow: 0 2px 0 #d9e1f4, 0 4px 8px rgba(70, 95, 180, .07);
  transition: transform .08s ease, box-shadow .08s ease, background .15s ease;
}
.kb-key:active { transform: translateY(2px); box-shadow: 0 0 0 #d9e1f4; background: var(--primary-soft); }
.kb-key.kb-fn { flex: 1.4 1 0; max-width: 58px; background: #e9eefb; font-size: 15px; }
.kb-key.kb-fn.active { background: var(--primary); border-color: var(--primary); color: #fff; }
.kb-key.kb-space { flex: 4 1 0; max-width: none; font-size: 13px; }
.kb-key.kb-space-full { flex: 1 1 0; }

.kb-submit {
  flex: 2.2 1 0; max-width: 140px; height: 40px; border: none; border-radius: 11px;
  background: linear-gradient(135deg, var(--primary), #8aa2ff); color: #fff;
  font-size: 14px; font-weight: 900; box-shadow: 0 4px 12px rgba(91, 124, 250, .3);
}
.kb-submit:disabled { opacity: .45; box-shadow: none; }
.kb-submit:active { transform: translateY(1px); }
.kb-purple .kb-key:active { background: var(--purple-soft); }
.kb-purple .kb-submit { background: linear-gradient(135deg, var(--purple), #c58cf3); box-shadow: 0 4px 12px rgba(165, 94, 234, .3); }
.kb-purple .kb-close { color: var(--purple); }

@keyframes kb-up { from { transform: translateY(100%); opacity: .5; } to { transform: none; opacity: 1; } }

@media (max-width: 360px) {
  .kb-row { gap: 4px; }
  .kb-key { height: 36px; font-size: 15px; border-radius: 8px; }
  .kb-submit { height: 36px; font-size: 13px; }
}
</style>
