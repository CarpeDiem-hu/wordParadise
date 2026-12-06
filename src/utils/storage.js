const PREFIX = 'word-wonderland:'

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null || raw === undefined) return fallback
    return JSON.parse(raw)
  } catch (e) {
    console.warn('[storage] 读取失败', key, e)
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch (e) {
    console.warn('[storage] 保存失败', key, e)
    return false
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch (e) {
    console.warn('[storage] 删除失败', key, e)
  }
}

export function exportAll() {
  const data = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(PREFIX)) {
        data[key.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(key))
      }
    }
  } catch (e) {
    console.warn('[storage] 导出失败', e)
  }
  return data
}

export function exportToFile() {
  const data = exportAll()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `单词乐园备份-${formatDate(new Date())}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function importFromFile(file) {
  const text = await file.text()
  const data = JSON.parse(text)
  Object.entries(data).forEach(([key, value]) => save(key, value))
  return true
}

export function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayKey(date = new Date()) {
  return formatDate(date)
}
