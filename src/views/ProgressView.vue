<script setup>
import { computed } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { useWordStore } from '../stores/words'
import { useProgressStore, BADGE_DEFS } from '../stores/progress'
import { useSettingsStore } from '../stores/settings'
import { GRADE_LABELS } from '../data/textbook'
import { speak } from '../utils/speech'

const wordStore = useWordStore()
const progress = useProgressStore()
const settings = useSettingsStore()

const stats = computed(() => progress.stats)
const masteredPercent = computed(() => stats.value.total ? Math.round(stats.value.mastered / stats.value.total * 100) : 0)
const maxWeekly = computed(() => Math.max(1, ...progress.weekly.map((d) => d.value)))
const masteredWords = computed(() => wordStore.words.filter((w) => progress.statusOf(w.id) === 'mastered'))
const treeLeaves = computed(() => Math.min(24, Math.ceil(stats.value.mastered / 4)))
const levelProgress = computed(() => (progress.points % 200) / 200 * 100)
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1 class="page-title">成长足迹</h1>
        <p class="page-subtitle">每记住一个单词，都会留下闪闪发光的痕迹</p>
      </div>
      <div class="row">
        <span class="chip chip-purple"><AppIcon name="star" :size="14" fill /> Lv.{{ progress.level }}</span>
        <span class="chip chip-orange"><AppIcon name="bolt" :size="14" /> {{ progress.points }} 积分</span>
      </div>
    </div>

    <!-- 核心指标 -->
    <section class="metric-grid">
      <div class="metric-card">
        <span class="m-icon blue"><AppIcon name="book" :size="22" /></span>
        <strong>{{ stats.total }}</strong><span>词库总量</span>
      </div>
      <div class="metric-card">
        <span class="m-icon green"><AppIcon name="check" :size="22" /></span>
        <strong>{{ stats.mastered }}</strong><span>已掌握</span>
      </div>
      <div class="metric-card">
        <span class="m-icon orange"><AppIcon name="bolt" :size="22" /></span>
        <strong>{{ stats.learning }}</strong><span>学习中</span>
      </div>
      <div class="metric-card">
        <span class="m-icon gray"><AppIcon name="clock" :size="22" /></span>
        <strong>{{ stats.fresh }}</strong><span>未开始</span>
      </div>
      <div class="metric-card">
        <span class="m-icon purple"><AppIcon name="target" :size="22" /></span>
        <strong>{{ progress.accuracy }}%</strong><span>默写正确率</span>
      </div>
      <div class="metric-card">
        <span class="m-icon pink"><AppIcon name="fire" :size="22" fill /></span>
        <strong>{{ progress.streak }}</strong><span>连续天数</span>
      </div>
    </section>

    <div class="progress-grid">
      <!-- 成长树 -->
      <section class="card tree-card">
        <div class="card-title"><AppIcon name="tree" :size="18" /> 我的单词成长树</div>
        <p class="small muted">每掌握 4 个单词，树上就长出一片新叶子</p>
        <div class="tree-visual">
          <svg viewBox="0 0 320 220" width="100%" height="200" aria-hidden="true">
            <path d="M160 210 Q155 165 160 130" stroke="#a9744f" stroke-width="12" fill="none" stroke-linecap="round" />
            <path d="M160 160 Q120 140 100 110" stroke="#a9744f" stroke-width="7" fill="none" stroke-linecap="round" />
            <path d="M160 150 Q200 135 220 105" stroke="#a9744f" stroke-width="7" fill="none" stroke-linecap="round" />
            <ellipse cx="160" cy="190" rx="72" ry="10" fill="#e8f5ec" />
            <g v-for="i in treeLeaves" :key="i">
              <ellipse
                :cx="80 + ((i * 47) % 165)" :cy="55 + ((i * 31) % 85)"
                rx="15" ry="10" :fill="i % 3 === 0 ? '#ffb3c7' : i % 3 === 1 ? '#8fd9b8' : '#a9c4ff'"
                :transform="`rotate(${(i * 37) % 80 - 40} ${80 + ((i * 47) % 165)} ${55 + ((i * 31) % 85)})`"
                opacity="0.95"
              />
            </g>
            <text v-if="treeLeaves === 0" x="160" y="95" text-anchor="middle" font-size="14" fill="#8a94b0">快去学习，让小树长大吧！</text>
          </svg>
          <div class="tree-caption"><strong>{{ stats.mastered }}</strong> 个已掌握单词</div>
        </div>
        <div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="small muted">当前等级 Lv.{{ progress.level }}</span><span class="small">距下一级 {{ 200 - progress.points % 200 }} 积分</span></div>
        <div class="progress-track"><div class="progress-fill purple" :style="{ width: levelProgress + '%', background: 'linear-gradient(90deg,#a55eea,#d4a3ff)' }" /></div>
      </section>

      <!-- 周活跃 -->
      <section class="card">
        <div class="card-title"><AppIcon name="chart" :size="18" /> 最近 7 天学习量</div>
        <div class="week-chart">
          <div v-for="d in progress.weekly" :key="d.key" class="week-col">
            <div class="week-bar-wrap">
              <div class="week-bar" :style="{ height: Math.max(4, d.value / maxWeekly * 100) + '%' }" :title="`${d.value} 次`">
                <span v-if="d.value">{{ d.value }}</span>
              </div>
            </div>
            <small>{{ d.label }}</small>
          </div>
        </div>
        <div class="daily-summary">
          <div><span>今日学习</span><b>{{ progress.todayStats.learn }}</b></div>
          <div><span>今日默写</span><b>{{ progress.todayStats.dictation }}</b></div>
          <div><span>今日积分</span><b>{{ progress.todayStats.points }}</b></div>
        </div>
      </section>
    </div>

    <!-- 年级分布 -->
    <section class="card" style="margin-top:18px">
      <div class="card-title"><AppIcon name="globe" :size="18" /> 各年级词汇掌握分布</div>
      <div class="dist-grid">
        <div v-for="g in progress.gradeStats" :key="g.grade" class="dist-item">
          <div class="dist-head"><strong>{{ GRADE_LABELS[g.grade] }}</strong><span class="small muted">{{ g.mastered }}/{{ g.total }}</span></div>
          <div class="progress-track"><div class="progress-fill" :style="{ width: (g.total ? g.mastered / g.total * 100 : 0) + '%' }" /></div>
          <div class="dist-legend"><span class="dot green"></span>掌握 {{ g.mastered }} <span class="dot orange"></span>学习中 {{ g.learning }} <span class="dot gray"></span>未学 {{ g.fresh }}</div>
        </div>
      </div>
    </section>

    <!-- 徽章 -->
    <section class="card" style="margin-top:18px">
      <div class="card-title"><AppIcon name="trophy" :size="18" /> 成就徽章 <span class="spacer"></span><span class="chip chip-orange">{{ progress.badges.length }} / {{ BADGE_DEFS.length }}</span></div>
      <div class="badge-list">
        <div v-for="b in BADGE_DEFS" :key="b.id" class="badge-box" :class="{ locked: !progress.badges.includes(b.id) }">
          <span class="badge-ico" :style="{ background: b.color + '22', color: b.color }"><AppIcon :name="b.icon" :size="26" fill /></span>
          <strong>{{ b.name }}</strong>
          <small>{{ b.desc }}</small>
        </div>
      </div>
    </section>

    <!-- 单词墙 -->
    <section class="card" style="margin-top:18px">
      <div class="card-title"><AppIcon name="star" :size="18" /> 已掌握的单词墙 <span class="spacer"></span><span class="chip chip-green">{{ masteredWords.length }} 个</span></div>
      <div v-if="masteredWords.length" class="word-wall">
        <button v-for="w in masteredWords.slice(0, 60)" :key="w.id" class="wall-word" @click="speak(w.word, { rate: settings.rate })" :title="w.meaning">
          <strong>{{ w.word }}</strong><small>{{ w.meaning }}</small>
        </button>
      </div>
      <div v-else class="empty"><p class="empty-title">单词墙还是空的</p><p class="small">去「学习默写」把单词变成已掌握吧！</p></div>
    </section>
  </div>
</template>

<style scoped>
.metric-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 18px; }
.metric-card { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 16px; box-shadow: var(--shadow); display: flex; flex-direction: column; gap: 2px; }
.metric-card strong { font-size: 25px; font-weight: 900; }
.metric-card > span:last-child { font-size: 11px; color: var(--muted); font-weight: 700; }
.m-icon { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; margin-bottom: 8px; }
.m-icon.blue { background: var(--primary-soft); color: var(--primary); } .m-icon.green { background: var(--green-soft); color: var(--green); } .m-icon.orange { background: var(--orange-soft); color: var(--orange); } .m-icon.gray { background: #f1f4fa; color: #98a3bf; } .m-icon.purple { background: var(--purple-soft); color: var(--purple); } .m-icon.pink { background: var(--pink-soft); color: var(--pink); }

.progress-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.tree-card { text-align: center; }
.tree-card .card-title, .tree-card > p { text-align: left; }
.tree-visual { margin: 8px 0 12px; }
.tree-caption { font-size: 13px; color: var(--muted); margin-bottom: 14px; }
.tree-caption strong { font-size: 20px; color: var(--green); }

.week-chart { display: flex; align-items: flex-end; gap: 8px; height: 190px; padding-top: 10px; }
.week-col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; }
.week-bar-wrap { flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; }
.week-bar { width: 70%; min-height: 4px; border-radius: 8px 8px 4px 4px; background: linear-gradient(180deg, var(--primary), #a7b8ff); position: relative; transition: height .4s; }
.week-bar span { position: absolute; top: -19px; left: 50%; transform: translateX(-50%); font-size: 11px; font-weight: 800; color: var(--primary); }
.week-col small { font-size: 11px; color: var(--muted); margin-top: 8px; }
.daily-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
.daily-summary > div { background: #f8faff; border-radius: 11px; padding: 10px; display: flex; flex-direction: column; text-align: center; }
.daily-summary span { font-size: 11px; color: var(--muted); }
.daily-summary b { font-size: 17px; }

.dist-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 22px; }
.dist-head { display: flex; justify-content: space-between; margin-bottom: 6px; }
.dist-legend { display: flex; gap: 8px; font-size: 10px; color: var(--muted); margin-top: 5px; align-items: center; }
.dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
.dot.green { background: var(--green); } .dot.orange { background: var(--orange); } .dot.gray { background: #c9d1e3; }

.badge-list { display: grid; grid-template-columns: repeat(7, 1fr); gap: 12px; }
.badge-box { text-align: center; padding: 12px 6px; border-radius: 14px; background: #fbfcff; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.badge-box.locked { opacity: .4; filter: grayscale(1); }
.badge-ico { width: 48px; height: 48px; border-radius: 15px; display: grid; place-items: center; }
.badge-box strong { font-size: 12px; }
.badge-box small { font-size: 10px; color: var(--muted); line-height: 1.3; }

.word-wall { display: flex; flex-wrap: wrap; gap: 9px; }
.wall-word { border: 1px solid var(--border); background: #fbfcff; border-radius: 12px; padding: 9px 13px; display: flex; flex-direction: column; align-items: flex-start; transition: .15s; }
.wall-word:hover { background: var(--primary-soft); border-color: var(--primary); transform: translateY(-2px); }
.wall-word strong { font-size: 13px; }
.wall-word small { font-size: 10px; color: var(--muted); }

@media (max-width: 1100px) { .metric-grid { grid-template-columns: repeat(3, 1fr); } .badge-list { grid-template-columns: repeat(4, 1fr); } }
@media (max-width: 860px) { .progress-grid, .dist-grid { grid-template-columns: 1fr; } .metric-grid { grid-template-columns: repeat(2, 1fr); } .badge-list { grid-template-columns: repeat(3, 1fr); } }
</style>
