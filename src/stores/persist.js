import { load, save } from '../utils/storage'

// Pinia 插件：自动把每个 store 持久化到 localStorage
export function persistPlugin({ store }) {
  const key = store.$id
  const saved = load(key)
  if (saved && typeof saved === 'object') {
    store.$patch(saved)
  } else {
    // 首次运行，把初始状态（含内置课本词库）写入本地
    save(key, JSON.parse(JSON.stringify(store.$state)))
  }
  store.$subscribe(
    (_mutation, state) => {
      save(key, JSON.parse(JSON.stringify(state)))
    },
    { detached: true }
  )
}
