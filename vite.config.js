import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // 相对路径：产物可直接放在任意子路径下访问（如 GitHub Pages 的 /wordParadise/）
  base: './',
  plugins: [vue()],
  build: {
    // 输出到 docs/，便于 GitHub Pages 直接选择 /docs 目录发布
    outDir: 'docs',
    emptyOutDir: true
  },
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})