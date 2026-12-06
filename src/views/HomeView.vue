<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import { useWordStore } from '../stores/words'
import { useProgressStore, BADGE_DEFS } from '../stores/progress'
import { useSettingsStore } from '../stores/settings'
import { GRADE_LABELS } from '../data/textbook'

const router = useRouter()
const wordStore = useWordStore()
const progress = useProgressStore()
const settings = useSettingsStore()

const stats = computed(() => progress.stats)
const masteredPercent = computed(() => stats.value.total ? Math.round(stats.value.mastered / stats.value.total * 100) : 0)
const todayDone = computed(() => progress.todayStats.learn + progress.todayStats.dictation)
const goalPercent = computed(() => Math.min(100, Math.round(todayDone.value / settings.dailyGoal * 100)))

const gradeBars = computed(() => progress.gradeStats.filter(g => g.total > 0))
const earnedBadges = computed(() => BADGE_DEFS.filter(b => progress.badges.includes(b.id)))

const games = [
  { path: '/games/match', icon: 'cards', title: '配对消消乐', desc: '英汉配对，消除得分', color: '#5b7cfa' },
  { path: '/games/listen', icon: 'headphone', title: '听音辨词', desc: '听发音，选单词', color: '#ff9f43' },
  { path: '/games/spell', icon: 'keyboard', title: '拼写闯关', desc: '看释义，拼单词', color: '#a55eea' },
  { path: '/games/flip', icon: 'game', title: '记忆翻牌', desc: '翻牌找配对', color: '#27c093' }
]

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return '夜深啦'
  if (h < 11) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}
</script>

<template>
  <div class="page home">
    <!-- 欢迎横幅 -->
    <section class="hero">
      <div class="hero-text">
        <span class="hero-tag"><AppIcon name="bulb" :size="14" /> 每天进步一点点</span>
        <h1>{{ greeting() }}，小小探险家！</h1>
        <p>今天也来和单词做朋友吧。先背一背，再默一默，记住的单词就会变成你的宝藏！</p>
        <div class="hero-actions">
          <router-link to="/learn" class="btn btn-primary btn-lg"><AppIcon name="pencil" :size="18" /> 开始背单词</router-link>
          <router-link to="/games" class="btn btn-ghost btn-lg"><AppIcon name="game" :size="18" /> 玩游戏</router-link>
        </div>
      </div>
      <div class="hero-visual">
        <div class="orbit orbit-1"></div>
        <div class="orbit orbit-2"></div>
        <div class="hero-book anim-float"><AppIcon name="book" :size="62" /></div>
        <span class="float-chip c1">Hello!</span>
        <span class="float-chip c2">A B C</span>
        <span class="float-chip c3">★</span>
      </div>
    </section>

    <!-- 核心数据 -->
    <section class="stat-grid">
      <div class="stat-card">
        <span class="stat-icon blue"><AppIcon name="book" :size="22" /></span>
        <div><p class="stat-num">{{ stats.total }}</p><p class="stat-label">词库总量</p></div>
      </div>
      <div class="stat-card">
        <span class="stat-icon green"><AppIcon name="check" :size="22" /></span>
        <div><p class="stat-num">{{ stats.mastered }}</p><p class="stat-label">已掌握</p></div>
      </div>
      <div class="stat-card">
        <span class="stat-icon orange"><AppIcon name="bolt" :size="22" /></span>
        <div><p class="stat-num">{{ stats.learning }}</p><p class="stat-label">学习中</p></div>
      </div>
      <div class="stat-card">
        <span class="stat-icon pink"><AppIcon name="fire" :size="22" fill /></span>
        <div><p class="stat-num">{{ progress.streak }}</p><p class="stat-label">连续打卡（天）</p></div>
      </div>
    </section>

    <div class="home-grid">
      <!-- 今日目标 -->
      <section class="card today-card">
        <div class="card-title"><AppIcon name="target" :size="18" /> 今日目标 <span class="spacer"></span><span class="chip chip-green">{{ todayDone }} / {{ settings.dailyGoal }}</span></div>
        <div class="goal-ring-wrap">
          <div class="goal-ring" :style="{ '--p': goalPercent + '%' }">
            <div class="goal-ring-inner"><strong>{{ goalPercent }}%</strong><small>已完成</small></div>
          </div>
          <div class="goal-info">
            <p class="goal-line"><span class="dot blue"></span> 学习新词 <b>{{ progress.todayStats.learn }}</b> 个</p>
            <p class="goal-line"><span class="dot green"></span> 默写练习 <b>{{ progress.todayStats.dictation }}</b> 次</p>
            <p class="goal-line"><span class="dot orange"></span> 游戏闯关 <b>{{ progress.todayStats.games }}</b> 局</p>
            <p class="goal-line"><span class="dot purple"></span> 今日获得 <b>{{ progress.todayStats.points }}</b> 积分</p>
          </div>
        </div>
        <div style="margin-top:16px">
          <div class="row" style="justify-content:space-between;margin-bottom:7px"><span class="small muted">整体掌握进度</span><b class="small">{{ masteredPercent }}%</b></div>
          <div class="progress-track"><div class="progress-fill green" :style="{ width: masteredPercent + '%' }" /></div>
        </div>
      </section>

      <!-- 学习闭环 -->
      <section class="card loop-card">
        <div class="card-title"><AppIcon name="refresh" :size="18" /> 学习闭环</div>
        <p class="small muted" style="margin:-6px 0 16px">背 → 默写 → 复习，写出单词才是真的记住了</p>
        <div class="loop-steps">
          <div class="loop-step">
            <span class="step-num s1">1</span>
            <div><strong>认读单词</strong><p class="tiny muted">看词形、听发音、读例句</p></div>
          </div>
          <div class="loop-arrow"><AppIcon name="chevron" :size="18" /></div>
          <div class="loop-step">
            <span class="step-num s2">2</span>
            <div><strong>听音默写</strong><p class="tiny muted">听发音，把单词拼出来</p></div>
          </div>
          <div class="loop-arrow"><AppIcon name="chevron" :size="18" /></div>
          <div class="loop-step">
            <span class="step-num s3">3</span>
            <div><strong>攻克掌握</strong><p class="tiny muted">连续答对 3 次，收进词库</p></div>
          </div>
        </div>
        <router-link to="/learn" class="btn btn-green" style="width:100%;margin-top:16px"><AppIcon name="pencil" :size="17" /> 进入学习闭环</router-link>
      </section>
    </div>

    <!-- 年级进度 -->
    <section class="card" style="margin-top:18px">
      <div class="card-title"><AppIcon name="chart" :size="18" /> 各年级掌握情况 <span class="spacer"></span><router-link to="/progress" class="btn btn-sm btn-ghost">查看完整报告 →</router-link></div>
      <div class="grade-list">
        <div v-for="g in gradeBars" :key="g.grade" class="grade-row">
          <span class="grade-name">{{ GRADE_LABELS[g.grade] }}</span>
          <div class="progress-track"><div class="progress-fill" :style="{ width: (g.total ? g.mastered / g.total * 100 : 0) + '%' }" /></div>
          <span class="grade-num">{{ g.mastered }}/{{ g.total }}</span>
        </div>
      </div>
    </section>

    <!-- 游戏与徽章 -->
    <div class="home-grid bottom-grid">
      <section>
        <div class="section-heading"><h2><AppIcon name="game" :size="20" /> 换个玩法记单词</h2><router-link to="/games" class="btn btn-sm btn-ghost">全部游戏</router-link></div>
        <div class="game-mini-grid">
          <router-link v-for="g in games" :key="g.path" :to="g.path" class="game-mini" :style="{ '--gc': g.color }">
            <span class="game-mini-icon"><AppIcon :name="g.icon" :size="24" /></span>
            <strong>{{ g.title }}</strong>
            <small>{{ g.desc }}</small>
          </router-link>
        </div>
      </section>
      <section class="card badge-card">
        <div class="card-title"><AppIcon name="trophy" :size="18" /> 我的徽章 <span class="spacer"></span><span class="chip chip-orange">{{ earnedBadges.length }}/{{ BADGE_DEFS.length }}</span></div>
        <div class="badge-grid">
          <div v-for="b in BADGE_DEFS" :key="b.id" class="badge-item" :class="{ locked: !progress.badges.includes(b.id) }" :title="b.desc">
            <span class="badge-icon" :style="{ background: b.color + '22', color: b.color }"><AppIcon :name="b.icon" :size="22" fill /></span>
            <small>{{ b.name }}</small>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.hero {
  position: relative; overflow: hidden; border-radius: 26px; padding: 34px 38px;
  background: linear-gradient(120deg, #5b7cfa 0%, #7a8ffb 45%, #a55eea 100%);
  color: #fff; box-shadow: 0 16px 40px rgba(91,124,250,.28); display: flex; min-height: 224px;
}
.hero-text { position: relative; z-index: 2; max-width: 62%; }
.hero-tag { display: inline-flex; align-items: center; gap: 5px; background: rgba(255,255,255,.2); padding: 5px 12px; border-radius: 99px; font-size: 12px; font-weight: 800; }
.hero h1 { font-size: 30px; font-weight: 900; margin: 14px 0 8px; }
.hero p { font-size: 14px; line-height: 1.7; opacity: .9; margin: 0 0 20px; max-width: 460px; }
.hero-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.hero-actions .btn-ghost { color: #fff; background: rgba(255,255,255,.16); border-color: rgba(255,255,255,.3); }
.hero-visual { position: absolute; right: 6%; top: 0; bottom: 0; width: 260px; display: grid; place-items: center; }
.orbit { position: absolute; border: 1.5px dashed rgba(255,255,255,.28); border-radius: 50%; }
.orbit-1 { width: 200px; height: 200px; }
.orbit-2 { width: 280px; height: 280px; }
.hero-book { width: 108px; height: 108px; border-radius: 30px; display: grid; place-items: center; background: rgba(255,255,255,.95); color: var(--primary); box-shadow: 0 18px 36px rgba(40,30,100,.25); transform: rotate(-8deg); }
.float-chip { position: absolute; background: #fff; color: var(--primary); font-weight: 900; font-size: 13px; padding: 7px 12px; border-radius: 12px; box-shadow: 0 8px 18px rgba(40,30,100,.18); }
.float-chip.c1 { top: 22px; right: 12px; }
.float-chip.c2 { bottom: 28px; left: 6px; color: var(--orange); }
.float-chip.c3 { top: 48px; left: 4px; color: var(--pink); font-size: 18px; }

.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 18px 0; }
.stat-card { background: #fff; border-radius: 18px; padding: 18px; box-shadow: var(--shadow); display: flex; align-items: center; gap: 14px; border: 1px solid var(--border); }
.stat-icon { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; flex: 0 0 46px; }
.stat-icon.blue { background: var(--primary-soft); color: var(--primary); }
.stat-icon.green { background: var(--green-soft); color: var(--green); }
.stat-icon.orange { background: var(--orange-soft); color: var(--orange); }
.stat-icon.pink { background: var(--pink-soft); color: var(--pink); }
.stat-num { font-size: 26px; font-weight: 900; margin: 0; line-height: 1.1; }
.stat-label { font-size: 12px; color: var(--muted); margin: 3px 0 0; font-weight: 700; }

.home-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.goal-ring-wrap { display: flex; align-items: center; gap: 26px; }
.goal-ring { width: 132px; height: 132px; border-radius: 50%; flex: 0 0 132px; display: grid; place-items: center; background: conic-gradient(var(--primary) var(--p), #edf1f9 0); }
.goal-ring-inner { width: 104px; height: 104px; border-radius: 50%; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.goal-ring-inner strong { font-size: 26px; font-weight: 900; color: var(--primary); }
.goal-ring-inner small { font-size: 11px; color: var(--muted); }
.goal-info { display: flex; flex-direction: column; gap: 10px; }
.goal-line { margin: 0; font-size: 13px; color: #66729a; display: flex; align-items: center; gap: 7px; }
.goal-line b { color: var(--text); }
.dot { width: 8px; height: 8px; border-radius: 50%; }
.dot.blue { background: var(--primary); } .dot.green { background: var(--green); } .dot.orange { background: var(--orange); } .dot.purple { background: var(--purple); }

.loop-steps { display: flex; align-items: center; }
.loop-step { display: flex; gap: 10px; align-items: flex-start; flex: 1; }
.loop-step strong { font-size: 13px; }
.loop-step p { margin: 2px 0 0; line-height: 1.35; }
.step-num { width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center; color: #fff; font-weight: 900; flex: 0 0 30px; }
.step-num.s1 { background: var(--primary); } .step-num.s2 { background: var(--orange); } .step-num.s3 { background: var(--green); }
.loop-arrow { color: #c8d0e4; margin: 0 6px; }

.grade-list { display: flex; flex-direction: column; gap: 12px; }
.grade-row { display: flex; align-items: center; gap: 14px; }
.grade-name { width: 58px; font-size: 13px; font-weight: 800; flex: 0 0 58px; }
.grade-num { width: 50px; text-align: right; font-size: 12px; color: var(--muted); font-weight: 700; }

.bottom-grid { margin-top: 18px; align-items: start; }
.section-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.section-heading h2 { margin: 0; font-size: 17px; font-weight: 900; display: flex; align-items: center; gap: 8px; }
.game-mini-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.game-mini { background: #fff; border-radius: 16px; padding: 16px; box-shadow: var(--shadow); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 4px; transition: .18s; }
.game-mini:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
.game-mini-icon { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: color-mix(in srgb, var(--gc) 14%, white); color: var(--gc); margin-bottom: 6px; }
.game-mini strong { font-size: 14px; }
.game-mini small { font-size: 11px; color: var(--muted); }

.badge-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.badge-item { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.badge-icon { width: 46px; height: 46px; border-radius: 15px; display: grid; place-items: center; }
.badge-item small { font-size: 10px; font-weight: 800; color: var(--text); text-align: center; }
.badge-item.locked { opacity: .32; filter: grayscale(1); }

@media (max-width: 860px) {
  .hero { padding: 24px; min-height: 200px; }
  .hero-text { max-width: 100%; }
  .hero h1 { font-size: 23px; }
  .hero-visual { display: none; }
  .stat-grid { grid-template-columns: repeat(2, 1fr); }
  .home-grid { grid-template-columns: 1fr; }
  .goal-ring-wrap { gap: 16px; }
  .badge-grid { grid-template-columns: repeat(3, 1fr); }
}
</style>
