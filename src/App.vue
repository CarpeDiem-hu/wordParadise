<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './components/AppIcon.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import { useProgressStore } from './stores/progress'
import { useWordStore } from './stores/words'
import { useSettingsStore } from './stores/settings'

const route = useRoute()
const progress = useProgressStore()
const words = useWordStore()
const settings = useSettingsStore()

const mainNav = [
  { path: '/', icon: 'home', label: '学习首页' },
  { path: '/words', icon: 'book', label: '单词管理' },
  { path: '/learn', icon: 'pencil', label: '学习默写' },
  { path: '/games', icon: 'game', label: '游戏乐园' },
  { path: '/progress', icon: 'chart', label: '成长足迹' }
]

const moreNav = [
  { path: '/read', icon: 'mic', label: '朗读跟读' },
  { path: '/settings', icon: 'settings', label: '设置' }
]

const mobileNav = [
  { path: '/', icon: 'home', label: '首页' },
  { path: '/words', icon: 'book', label: '单词' },
  { path: '/learn', icon: 'pencil', label: '学习' },
  { path: '/games', icon: 'game', label: '游戏' },
  { path: '/progress', icon: 'chart', label: '成长' },
  { path: '/read', icon: 'mic', label: '朗读' },
  { path: '/settings', icon: 'settings', label: '设置' }
]

const isGameRoute = computed(() => route.path.startsWith('/games'))
const dateText = computed(() => {
  const d = new Date()
  const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()]
  return `${d.getMonth() + 1}月${d.getDate()}日 · ${week}`
})
const goalPercent = computed(() => {
  return Math.min(100, Math.round((progress.todayStats.learn + progress.todayStats.dictation) / settings.dailyGoal * 100))
})
</script>

<template>
  <div class="app-shell">
    <!-- 侧边栏（桌面） -->
    <aside class="sidebar">
      <router-link to="/" class="brand">
        <span class="brand-mark"><AppIcon name="book" :size="24" /></span>
        <span class="brand-text">
          <strong>单词乐园</strong>
          <small>Word Wonderland</small>
        </span>
      </router-link>

      <nav class="side-nav">
        <p class="nav-label">学习空间</p>
        <router-link
          v-for="item in mainNav" :key="item.path" :to="item.path"
          class="nav-item" :class="{ active: item.path === '/' ? route.path === '/' : route.path.startsWith(item.path) }"
        >
          <AppIcon :name="item.icon" :size="19" />
          <span>{{ item.label }}</span>
          <span v-if="item.path === '/words'" class="nav-count">{{ words.total }}</span>
        </router-link>

        <p class="nav-label" style="margin-top:22px">更多</p>
        <router-link v-for="item in moreNav" :key="item.path" :to="item.path" class="nav-item" :class="{ active: route.path === item.path }">
          <AppIcon :name="item.icon" :size="19" />
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="side-card">
        <div class="side-card-top">
          <span class="level-badge">Lv.{{ progress.level }}</span>
          <span class="small muted">{{ progress.points }} 积分</span>
        </div>
        <div class="progress-track" style="margin:10px 0 6px"><div class="progress-fill" :style="{ width: goalPercent + '%' }" /></div>
        <p class="tiny muted">今日目标 {{ progress.todayStats.learn + progress.todayStats.dictation }} / {{ settings.dailyGoal }}</p>
      </div>
    </aside>

    <!-- 主内容 -->
    <div class="main-wrap">
      <header class="topbar">
        <div class="topbar-left">
          <span class="topbar-date">{{ dateText }}</span>
          <span class="topbar-hi">今天也要加油哦！</span>
        </div>
        <div class="topbar-right">
          <span class="stat-pill chip-orange"><AppIcon name="fire" :size="15" fill /> {{ progress.streak }} 天连续</span>
          <span class="stat-pill chip-green"><AppIcon name="check" :size="15" /> {{ progress.stats.mastered }} 已掌握</span>
          <router-link to="/learn" class="btn btn-primary btn-sm"><AppIcon name="bolt" :size="15" /> 开始学习</router-link>
        </div>
      </header>

      <main :class="{ 'games-main': isGameRoute }">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <!-- 全局确认弹窗 -->
    <ConfirmDialog />

    <!-- 底部导航（移动端） -->
    <nav class="bottom-nav">
      <router-link v-for="item in mobileNav" :key="item.path" :to="item.path" class="bottom-item" :title="item.path === '/read' ? '朗读跟读' : item.label" :class="{ active: item.path === '/' ? route.path === '/' : route.path.startsWith(item.path) }">
        <AppIcon :name="item.icon" :size="19" />
        <span>{{ item.label }}</span>
      </router-link>
    </nav>
  </div>
</template>

<style scoped>
.app-shell { display: flex; min-height: 100vh; }

.sidebar {
  width: 236px; flex: 0 0 236px; background: rgba(255,255,255,.92);
  border-right: 1px solid var(--border); padding: 22px 16px;
  display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh;
  backdrop-filter: blur(10px); z-index: 5;
}
.brand { display: flex; align-items: center; gap: 11px; padding: 2px 8px 22px; }
.brand-mark {
  width: 42px; height: 42px; border-radius: 13px; display: grid; place-items: center;
  background: linear-gradient(135deg, var(--primary), #8aa2ff); color: #fff;
  box-shadow: 0 8px 18px rgba(91,124,250,.3);
}
.brand-text { display: flex; flex-direction: column; line-height: 1.15; }
.brand-text strong { font-size: 18px; font-weight: 900; }
.brand-text small { font-size: 10px; color: var(--muted); letter-spacing: .4px; }

.nav-label { font-size: 11px; font-weight: 800; color: #aab3cc; margin: 4px 12px 8px; letter-spacing: .5px; }
.side-nav { flex: 1; overflow-y: auto; }
.nav-item {
  display: flex; align-items: center; gap: 11px; padding: 11px 13px; border-radius: 12px;
  font-size: 14px; font-weight: 700; color: #6d7898; margin-bottom: 3px; transition: .15s;
}
.nav-item:hover { background: var(--primary-soft); color: var(--primary-dark); }
.nav-item.active { background: var(--primary); color: #fff; box-shadow: 0 6px 16px rgba(91,124,250,.24); }
.nav-count { margin-left: auto; font-size: 11px; background: rgba(91,124,250,.12); color: var(--primary); padding: 2px 8px; border-radius: 99px; }
.nav-item.active .nav-count { background: rgba(255,255,255,.22); color: #fff; }

.side-card { background: linear-gradient(135deg, #f0f4ff, #f9f4ff); border-radius: 14px; padding: 14px; }
.side-card-top { display: flex; align-items: center; justify-content: space-between; }
.level-badge { background: var(--purple); color: #fff; font-weight: 900; font-size: 12px; padding: 3px 10px; border-radius: 99px; }

.main-wrap { flex: 1; min-width: 0; }
.topbar {
  height: 66px; padding: 0 30px; display: flex; align-items: center; justify-content: space-between;
  background: rgba(255,255,255,.7); border-bottom: 1px solid var(--border); backdrop-filter: blur(10px);
  position: sticky; top: 0; z-index: 4;
}
.topbar-left { display: flex; align-items: baseline; gap: 12px; }
.topbar-date { font-size: 13px; color: var(--muted); font-weight: 700; }
.topbar-hi { font-size: 14px; font-weight: 800; }
.topbar-right { display: flex; align-items: center; gap: 10px; }
.stat-pill { display: inline-flex; align-items: center; gap: 5px; padding: 7px 12px; border-radius: 99px; font-size: 12px; font-weight: 800; }

main { min-height: calc(100vh - 66px); }
.games-main { padding: 0; }

.bottom-nav { display: none; }

.fade-enter-active, .fade-leave-active { transition: opacity .18s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media (max-width: 1000px) {
  .sidebar { width: 76px; flex-basis: 76px; padding: 18px 10px; }
  .brand-text, .nav-label, .nav-item span:not(.nav-count), .side-card { display: none; }
  .brand { justify-content: center; padding: 2px 0 22px; }
  .nav-item { justify-content: center; padding: 12px; }
  .nav-count { display: none; }
}
@media (max-width: 860px) {
  .sidebar { display: none; }
  .topbar { padding: 0 16px; height: 58px; }
  .topbar-hi { display: none; }
  .topbar-right .stat-pill { display: none; }
  .bottom-nav {
    display: flex; position: fixed; bottom: 0; left: 0; right: 0; z-index: 20;
    height: calc(64px + env(safe-area-inset-bottom)); padding-bottom: env(safe-area-inset-bottom);
    background: rgba(255,255,255,.96); border-top: 1px solid var(--border); backdrop-filter: blur(12px);
  }
  .bottom-item { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: #98a2bd; font-size: 10.5px; font-weight: 800; white-space: nowrap; }
  .bottom-item.active { color: var(--primary); }
  main { min-height: calc(100vh - 58px); }
}
@media (max-width: 360px) {
  .bottom-item { font-size: 10px; gap: 2px; }
}
@supports (height: 100dvh) {
  .app-shell { min-height: 100dvh; }
  .sidebar { height: 100dvh; }
  .topbar { top: 0; }
  main { min-height: calc(100dvh - 58px); }
}
</style>
