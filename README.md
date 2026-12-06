# 单词乐园 · Word Wonderland

> 面向中小学的纯前端英语单词学习工具：背单词、听音默写、四款小游戏、成长可视化、朗读跟读，一站式闭环。

[![Vue](https://img.shields.io/badge/Vue-3.5-42b883)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646cff)](https://vite.dev/)
[![Pinia](https://img.shields.io/badge/Pinia-2.2-ffd859)](https://pinia.vuejs.org/)
[![No Backend](https://img.shields.io/badge/backend-none-lightgrey)](#数据存储)

## 简介

单词乐园是一个**不需要后端、不需要注册**的英语学习应用。打开网页即可学习，所有数据保存在浏览器本地，既适合孩子自己练习，也适合家长/老师整理词表。

- 内置 **1–9 年级课本词库 138 词**，含音标、释义、例句与翻译，按主题/单元归类。
- 学习闭环：**背诵卡片 → 听音默写 → 连续答对判定掌握 → 错题再练**。
- 四款小游戏把复习变成闯关，进度、积分、徽章、连续打卡全程记录。

## 功能特性

### 学习首页
今日目标进度、待复习/待学习统计、推荐学习入口、最近成绩一览。

### 单词管理
- 单词增删改查，支持音标、释义、例句、例句翻译、年级、单元/主题。
- 按年级、掌握状态、来源（内置/自定义/导入）筛选与搜索。
- **批量导入**：支持 CSV / JSON，弹窗内可直接下载模板；年级列优先于下拉选择。
- **导出**：一键导出 CSV，方便在 Excel 中编辑后再导回。

### 学习默写
- 背诵卡片：正面单词 + 音标 + 发音，反面释义与例句。
- 听音默写：听发音拼写单词，逐字母提示，答错自动进入错题本。
- 掌握判定：连续答对 N 次（默认 3 次，可在设置中调整）。
- 错题本：集中重练易错词，掌握后自动移出。

### 游戏乐园
| 游戏 | 玩法 |
| --- | --- |
| 配对消消乐 | 单词与释义两两配对，限时消除 |
| 听音辨词 | 听发音从四个选项中选出正确单词 |
| 拼写闯关 | 按字母顺序拼出单词，连击加分 |
| 记忆翻牌 | 翻开卡片配对单词与释义，考验记忆力 |

四款游戏均带计时、连击、积分与最高分记录，成绩计入成长数据。

### 成长足迹
掌握率总览、年级分布、成长树、近 7 天活跃柱状图、单词墙、连续打卡天数与徽章（初露锋芒、词汇达人、单词王者、坚持不懈、习惯养成、神枪手、积分富豪）。

### 朗读跟读
- 支持单词、句子、短文与自定义文本朗读。
- 短文逐句高亮跟读，可循环播放单句。
- 页面内可快速进入发音设置。

### 设置
- **发音**：口音（美/英/澳/加）、系统语音、语速、音调、音量、自动发音、试听。
- **学习**：每日目标词数、掌握判定阈值、默认年级。
- **数据**：备份导出、备份恢复、清空重置。

### 移动端体验
- 底部导航 7 个入口（首页 / 单词 / 学习 / 游戏 / 成长 / 朗读 / 设置），适配刘海屏安全区。
- **自定义键盘**：默写、拼写闯关、单词表单在手机上使用自绘字母键盘，避免系统输入法的联想词干扰。
- 触控优化：按钮与开关放大到易点尺寸，输入框 16px 防止 iOS 聚焦自动缩放。

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | Vue 3（Composition API，JavaScript，无 TypeScript） |
| 构建 | Vite 6 |
| 状态管理 | Pinia 2 + 自研 localStorage 持久化插件 |
| 路由 | vue-router 4（hash 模式，可直接部署到任意静态托管） |
| 样式 | 原生 CSS（CSS 变量 + 响应式布局，桌面/平板/手机自适应） |
| 发音 | Web Speech API（`speechSynthesis`） |

无后端、无第三方 UI 库、无外部字体与图片依赖，构建产物可直接当静态站点托管。

## 快速开始

环境要求：Node.js ≥ 18，npm ≥ 9。

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 生产构建，产物在 docs/
npm run build

# 预览构建产物
npm run preview
```

部署时把 `docs/` 目录上传到任意静态托管（GitHub Pages、Gitee Pages、Vercel、Nginx 等）即可。构建时已设置 `base: './'`，产物放在任何子路径下都能正常加载；路由为 hash 模式，无需额外配置 history 回退规则。

**GitHub Pages 部署**：仓库已把构建输出固定到 `docs/`，在仓库 `Settings → Pages` 中选择 `Deploy from a branch`，分支选 `main`、目录选 `/docs` 即可，访问地址为 `https://<用户名>.github.io/wordParadise/`。`docs/.nojekyll` 已随产物一起生成，避免 Jekyll 干扰静态资源。

## 目录结构

```
.
├── index.html                 # 入口 HTML
├── vite.config.js             # Vite 配置（端口 5173，产物输出到 docs/）
├── public/                    # 原样拷贝到产物的静态文件（.nojekyll）
├── docs/                      # 构建产物，GitHub Pages 发布目录
├── src
│   ├── main.js                # 应用入口：Pinia、路由、发音配置同步
│   ├── App.vue                # 整体布局：侧边栏 / 顶栏 / 移动端底部导航
│   ├── components
│   │   ├── AppIcon.vue        # 内置 SVG 图标集
│   │   └── GameFrame.vue      # 游戏通用外框（计分、连击、结算）
│   ├── data
│   │   ├── textbook.js        # 内置 1–9 年级词库
│   │   └── reading.js         # 跟读句子与短文
│   ├── router/index.js        # 路由表
│   ├── stores
│   │   ├── persist.js         # Pinia 持久化插件（写入 localStorage）
│   │   ├── words.js           # 单词数据与增删改查、导入导出
│   │   ├── progress.js        # 学习记录、积分、等级、徽章、打卡
│   │   └── settings.js        # 发音与学习偏好
│   ├── styles/main.css        # 全局样式与设计变量
│   ├── utils
│   │   ├── speech.js          # 朗读封装（全局发音配置、语音列表订阅）
│   │   └── storage.js         # localStorage 读写与备份导入导出
│   └── views
│       ├── HomeView.vue       # 学习首页
│       ├── WordsView.vue      # 单词管理
│       ├── LearnView.vue      # 背诵 / 默写
│       ├── GamesView.vue      # 游戏列表
│       ├── games/             # 四款游戏
│       ├── ProgressView.vue   # 成长足迹
│       ├── ReadView.vue       # 朗读跟读
│       └── SettingsView.vue   # 设置
```

## 数据存储

- 所有数据通过 Pinia 持久化插件写入 `localStorage`，键名统一前缀 `word-wonderland:`。
- 数据完全保存在本机浏览器，换浏览器 / 清缓存 / 无痕模式下数据不通用。
- 需要迁移时，在「设置 → 数据」中导出备份 JSON，在另一台设备导入即可。
- 建议定期备份；清除浏览器数据会导致学习记录丢失。

## 批量导入格式

在「单词管理 → 批量导入」中下载模板，支持 CSV 与 JSON 两种格式。

CSV 表头与列顺序：

```csv
单词,音标,释义,例句,例句翻译,年级,单元
apple,/ˈæpl/,苹果,I have an apple.,我有一个苹果。,1,水果
```

说明：
- 支持标准 CSV 引号转义，例句内包含逗号不会错位。
- 表头行会自动跳过。
- 年级列优先于弹窗中的年级选择；留空则使用弹窗所选年级。

JSON 模板为对象数组：

```json
[
  {
    "word": "apple",
    "phonetic": "/ˈæpl/",
    "meaning": "苹果",
    "example": "I have an apple.",
    "exampleCn": "我有一个苹果。",
    "grade": 1,
    "unit": "水果"
  }
]
```

## 发音说明

朗读基于浏览器内置的 Web Speech API：

- 推荐 Chrome / Edge（桌面与 Android）、Safari（macOS / iOS）；首次朗读可能需要用户点击后才能播报。
- 可用语音取决于操作系统已安装的语音包，在「设置 → 发音 → 系统语音」中可手动指定。
- 纯前端应用无法录音评分，跟读页提供的是标准发音朗读与逐句跟读辅助。

## 常见问题

**为什么换台电脑学习记录就没了？**
数据只存在浏览器 localStorage 中。请在原设备导出备份，在新设备导入。

**能不能多人/多孩子分开使用？**
当前版本为单人档案，所有记录共享一套数据。如需多档案，可自行改造 `progress` store 增加档案维度。

**构建后页面空白？**
请用静态服务器打开 `docs/index.html`，不要直接双击以 `file://` 协议打开模块化脚本。

## 许可

本项目仅用于学习与教学用途，未声明开源许可证；如需商用或二次分发，请先联系作者。