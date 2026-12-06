import { createApp, watch } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { persistPlugin } from './stores/persist'
import { useSettingsStore } from './stores/settings'
import { configureSpeech } from './utils/speech'
import './styles/main.css'

const pinia = createPinia()
pinia.use(persistPlugin)

const app = createApp(App)
app.use(pinia)
app.use(router)

// 设置变化后同步到朗读工具，全应用发音配置统一生效
// 注意：必须在 app.use(pinia) 之后创建 store，持久化插件才会生效
const settings = useSettingsStore(pinia)
watch(() => settings.$state, (state) => configureSpeech(state), { deep: true, immediate: true })
app.mount('#app')
