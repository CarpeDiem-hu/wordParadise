import { reactive } from 'vue'

// 全局确认弹窗状态：任意页面调用 showConfirm() 即可得到 Promise<boolean>
export const confirmState = reactive({
  visible: false,
  title: '请确认',
  message: '',
  confirmText: '确定',
  cancelText: '取消',
  danger: false
})

let resolver = null

export function showConfirm(message, options = {}) {
  return new Promise((resolve) => {
    confirmState.title = options.title || '请确认'
    confirmState.message = message
    confirmState.confirmText = options.confirmText || '确定'
    confirmState.cancelText = options.cancelText || '取消'
    confirmState.danger = !!options.danger
    confirmState.visible = true
    resolver = resolve
  })
}

function finish(value) {
  confirmState.visible = false
  if (resolver) {
    resolver(value)
    resolver = null
  }
}

export function confirmOk() { finish(true) }
export function confirmCancel() { finish(false) }
