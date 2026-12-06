<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  score: { type: Number, default: 0 },
  combo: { type: Number, default: 0 },
  seconds: { type: Number, default: 0 },
  best: { type: Number, default: 0 }
})
defineEmits(['restart'])
</script>

<template>
  <div class="games-page">
    <div class="game-header">
      <router-link to="/games" class="btn btn-ghost btn-sm"><AppIcon name="back" :size="15" /> 游戏中心</router-link>
      <div class="game-header-title">
        <h1>{{ title }}</h1>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <button class="btn btn-ghost btn-sm" @click="$emit('restart')"><AppIcon name="refresh" :size="15" /> 重新开始</button>
    </div>

    <div class="game-stats">
      <div class="gstat"><span>得分</span><strong>{{ score }}</strong></div>
      <div class="gstat"><span>连击</span><strong class="orange">x{{ combo }}</strong></div>
      <div class="gstat"><span>用时</span><strong class="purple">{{ seconds }}s</strong></div>
      <div class="gstat"><span>最高分</span><strong class="green">{{ best }}</strong></div>
    </div>

    <slot />
  </div>
</template>

<style scoped>
.games-page { max-width: 1080px; margin: 0 auto; padding: 24px 30px 60px; }
.game-header { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
.game-header-title { flex: 1; text-align: center; min-width: 200px; }
.game-header-title h1 { margin: 0; font-size: 22px; font-weight: 900; }
.game-header-title p { margin: 2px 0 0; font-size: 12px; color: var(--muted); }
.game-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
.gstat { background: #fff; border: 1px solid var(--border); border-radius: 14px; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; box-shadow: var(--shadow); }
.gstat span { font-size: 12px; color: var(--muted); font-weight: 700; }
.gstat strong { font-size: 20px; font-weight: 900; color: var(--primary); }
.gstat strong.orange { color: var(--orange); } .gstat strong.purple { color: var(--purple); } .gstat strong.green { color: var(--green); }
@media (max-width: 860px) {
  .games-page { padding: 16px 14px 90px; }
  .game-stats { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 600px) {
  .game-header { display: grid; grid-template-columns: 1fr auto; gap: 10px; }
  .game-header-title { grid-column: 1 / -1; grid-row: 1; min-width: 0; }
  .game-header-title h1 { font-size: 20px; }
  .game-header-title p { margin: 4px auto 0; max-width: 320px; line-height: 1.5; }
  .game-header > .btn { grid-row: 2; }
  .game-header > .btn:last-child { justify-self: end; }
}
</style>
