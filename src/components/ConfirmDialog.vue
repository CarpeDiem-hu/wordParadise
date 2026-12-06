<script setup>
import { onMounted, onUnmounted } from 'vue'
import AppIcon from './AppIcon.vue'
import { confirmState, confirmOk, confirmCancel } from '../utils/confirm'

function onKey(e) {
  if (!confirmState.visible) return
  if (e.key === 'Escape') confirmCancel()
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="cf">
      <div v-if="confirmState.visible" class="cf-mask" @click.self="confirmCancel">
        <div class="cf-box" role="alertdialog" aria-modal="true">
          <div class="cf-icon" :class="{ danger: confirmState.danger }">
            <AppIcon :name="confirmState.danger ? 'trash' : 'info'" :size="24" />
          </div>
          <h3 class="cf-title">{{ confirmState.title }}</h3>
          <p class="cf-message">{{ confirmState.message }}</p>
          <div class="cf-actions">
            <button type="button" class="btn btn-ghost cf-btn" @click="confirmCancel">{{ confirmState.cancelText }}</button>
            <button type="button" class="btn cf-btn" :class="confirmState.danger ? 'btn-danger-solid' : 'btn-primary'" @click="confirmOk">{{ confirmState.confirmText }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cf-mask {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(28, 38, 70, .46); backdrop-filter: blur(4px);
  display: grid; place-items: center; padding: 20px;
}
.cf-box {
  width: min(400px, 100%); background: #fff; border-radius: 22px;
  padding: 28px 26px 22px; text-align: center; box-shadow: var(--shadow-lg);
}
.cf-icon {
  width: 58px; height: 58px; margin: 0 auto 16px; border-radius: 18px;
  display: grid; place-items: center; background: var(--primary-soft); color: var(--primary);
}
.cf-icon.danger { background: var(--red-soft); color: var(--red); }
.cf-title { margin: 0 0 8px; font-size: 19px; font-weight: 900; }
.cf-message { margin: 0 0 24px; color: var(--muted); font-size: 14px; line-height: 1.7; }
.cf-actions { display: flex; gap: 12px; }
.cf-btn { flex: 1; min-height: 44px; font-size: 15px; font-weight: 800; }
.btn-danger-solid {
  background: var(--red); color: #fff; border-color: var(--red);
  box-shadow: 0 6px 16px rgba(224, 68, 86, .28);
}
.btn-danger-solid:hover { filter: brightness(.96); }

.cf-enter-active, .cf-leave-active { transition: opacity .18s ease; }
.cf-enter-active .cf-box, .cf-leave-active .cf-box { transition: transform .18s ease; }
.cf-enter-from, .cf-leave-to { opacity: 0; }
.cf-enter-from .cf-box, .cf-leave-to .cf-box { transform: translateY(12px) scale(.96); }
</style>
