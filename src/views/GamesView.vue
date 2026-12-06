<script setup>
import AppIcon from '../components/AppIcon.vue'
import { load } from '../utils/storage'
import { useProgressStore } from '../stores/progress'

const progress = useProgressStore()

const games = [
  {
    path: '/games/match', icon: 'cards', title: '配对消消乐', color: '#5b7cfa', tag: '经典必玩',
    desc: '英汉配对，点点消掉。考考你的反应和词汇量！',
    how: '点击英文与对应中文，配对成功即消除', key: 'best-match'
  },
  {
    path: '/games/listen', icon: 'headphone', title: '听音辨词', color: '#ff9f43', tag: '听力训练',
    desc: '只听发音，从四个选项中找出正确的单词。',
    how: '点击喇叭听发音，选出听到的单词', key: 'best-listen'
  },
  {
    path: '/games/spell', icon: 'keyboard', title: '拼写闯关', color: '#a55eea', tag: '默写挑战',
    desc: '看释义、听发音，把单词完整拼写出来。',
    how: '根据中文提示拼出英文单词，连对有加成', key: 'best-spell'
  },
  {
    path: '/games/flip', icon: 'game', title: '记忆翻牌', color: '#27c093', tag: '记忆训练',
    desc: '翻开卡片寻找配对，用最少的步数全部找到。',
    how: '每次翻两张，找出相同的单词与释义', key: 'best-flip'
  }
]

function best(key) {
  return load(key, 0) || 0
}
</script>

<template>
  <div class="page games-hub">
    <div class="page-head">
      <div>
        <h1 class="page-title">游戏乐园</h1>
        <p class="page-subtitle">换着花样记单词，玩着玩着就记住啦</p>
      </div>
      <span class="chip chip-orange"><AppIcon name="bolt" :size="14" /> 累计 {{ progress.points }} 积分</span>
    </div>

    <div class="banner">
      <div>
        <h2>边玩边学，效率翻倍</h2>
        <p>每个游戏都会用到词库里的单词。你可以先在「单词管理」里添加课外单词，再来这里挑战。</p>
      </div>
      <div class="banner-art"><AppIcon name="game" :size="64" /></div>
    </div>

    <div class="game-grid">
      <router-link v-for="g in games" :key="g.path" :to="g.path" class="game-card" :style="{ '--gc': g.color }">
        <div class="game-card-head">
          <span class="game-icon"><AppIcon :name="g.icon" :size="30" /></span>
          <span class="game-tag">{{ g.tag }}</span>
        </div>
        <h3>{{ g.title }}</h3>
        <p>{{ g.desc }}</p>
        <div class="how"><AppIcon name="bulb" :size="14" /> {{ g.how }}</div>
        <div class="game-card-foot">
          <span class="small muted">最高分 <b>{{ best(g.key) }}</b></span>
          <span class="play-link">开始挑战 <AppIcon name="chevron" :size="15" /></span>
        </div>
      </router-link>
    </div>

    <section class="card tips-card">
      <div class="card-title"><AppIcon name="info" :size="18" /> 小提示</div>
      <div class="tips-grid">
        <div><span class="tip-n">1</span><p>游戏会随机抽取当前词库中的单词，词库越丰富，挑战越有趣。</p></div>
        <div><span class="tip-n">2</span><p>游戏得分会累计为积分，积分可以提升你的学习等级。</p></div>
        <div><span class="tip-n">3</span><p>配合「学习默写」使用，先用游戏激活记忆，再用默写检验成果。</p></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.banner { background: linear-gradient(115deg, #fff4e8, #f1efff); border-radius: 22px; padding: 26px 30px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; overflow: hidden; }
.banner h2 { margin: 0 0 8px; font-size: 21px; font-weight: 900; }
.banner p { margin: 0; font-size: 13px; color: #707b9c; max-width: 520px; line-height: 1.7; }
.banner-art { width: 90px; height: 90px; border-radius: 26px; background: #fff; color: var(--purple); display: grid; place-items: center; box-shadow: var(--shadow); transform: rotate(8deg); flex: 0 0 90px; }

.game-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
.game-card { background: #fff; border: 1px solid var(--border); border-radius: 22px; padding: 24px; box-shadow: var(--shadow); transition: .2s; position: relative; overflow: hidden; }
.game-card::after { content: ''; position: absolute; width: 160px; height: 160px; border-radius: 50%; background: color-mix(in srgb, var(--gc) 8%, transparent); right: -60px; top: -70px; }
.game-card:hover { transform: translateY(-6px); box-shadow: var(--shadow-lg); }
.game-card-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.game-icon { width: 56px; height: 56px; border-radius: 17px; display: grid; place-items: center; background: color-mix(in srgb, var(--gc) 14%, white); color: var(--gc); }
.game-tag { font-size: 11px; font-weight: 800; color: var(--gc); background: color-mix(in srgb, var(--gc) 12%, white); padding: 4px 10px; border-radius: 99px; }
.game-card h3 { font-size: 19px; font-weight: 900; margin: 0 0 7px; }
.game-card > p { font-size: 13px; color: #6c7797; margin: 0 0 12px; line-height: 1.6; }
.how { font-size: 12px; color: var(--gc); background: color-mix(in srgb, var(--gc) 7%, white); border-radius: 10px; padding: 9px 11px; display: flex; align-items: center; gap: 6px; }
.game-card-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--border); }
.play-link { color: var(--gc); font-size: 13px; font-weight: 800; display: inline-flex; align-items: center; gap: 3px; }

.tips-card { margin-top: 20px; }
.tips-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.tips-grid > div { display: flex; gap: 10px; }
.tips-grid p { margin: 0; font-size: 12px; color: #6c7797; line-height: 1.6; }
.tip-n { width: 24px; height: 24px; border-radius: 8px; background: var(--primary-soft); color: var(--primary); font-weight: 900; font-size: 12px; display: grid; place-items: center; flex: 0 0 24px; }

@media (max-width: 860px) {
  .game-grid { grid-template-columns: 1fr; }
  .banner-art { display: none; }
  .tips-grid { grid-template-columns: 1fr; }
}
</style>
