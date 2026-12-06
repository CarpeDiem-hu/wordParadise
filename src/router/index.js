import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
    meta: { title: '学习首页', icon: 'home' }
  },
  {
    path: '/words',
    name: 'words',
    component: () => import('../views/WordsView.vue'),
    meta: { title: '单词管理', icon: 'book' }
  },
  {
    path: '/learn',
    name: 'learn',
    component: () => import('../views/LearnView.vue'),
    meta: { title: '学习默写', icon: 'pencil' }
  },
  {
    path: '/games',
    name: 'games',
    component: () => import('../views/GamesView.vue'),
    meta: { title: '游戏乐园', icon: 'game' }
  },
  {
    path: '/games/match',
    name: 'game-match',
    component: () => import('../views/games/MatchGame.vue'),
    meta: { title: '配对消消乐', icon: 'game' }
  },
  {
    path: '/games/listen',
    name: 'game-listen',
    component: () => import('../views/games/ListenGame.vue'),
    meta: { title: '听音辨词', icon: 'headphone' }
  },
  {
    path: '/games/spell',
    name: 'game-spell',
    component: () => import('../views/games/SpellGame.vue'),
    meta: { title: '拼写闯关', icon: 'keyboard' }
  },
  {
    path: '/games/flip',
    name: 'game-flip',
    component: () => import('../views/games/FlipGame.vue'),
    meta: { title: '记忆翻牌', icon: 'cards' }
  },
  {
    path: '/progress',
    name: 'progress',
    component: () => import('../views/ProgressView.vue'),
    meta: { title: '成长足迹', icon: 'chart' }
  },
  {
    path: '/read',
    name: 'read',
    component: () => import('../views/ReadView.vue'),
    meta: { title: '朗读跟读', icon: 'mic' }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../views/SettingsView.vue'),
    meta: { title: '设置', icon: 'settings' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.afterEach((to) => {
  document.title = `${to.meta.title || '学习'} · 单词乐园`
})

export default router
