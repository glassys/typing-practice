# TypePractice

> 懂你弱点的打字私教 — 支持英文、中文拼音、小鹤双拼、代码四种模式，具备弱项智能分析和靶向训练能力。

## 功能

- **📚 系统教程** — 英文打字（6课）、拼音打字（12课）、小鹤双拼（12课）
- **⚡ 自由挑战** — 计时模式（30s/60s/120s）、定量模式（25/50/100词）、无尽模式
- **📋 自定义导入** — 粘贴文本或上传文件，自动检测语言
- **📊 分析中心** — WPM 趋势图、按键热力图、错误模式分析、模式对比
- **🔊 音效反馈** — Web Audio API 合成，机械按键音 + 错误提示 + 完成音
- **🌙 暗色主题** — 支持亮色/暗色切换
- **⌨️ 三种键盘布局** — QWERTY / Dvorak / Colemak
- **📴 完全离线** — 无需网络，所有数据本地存储

## 快速开始

```bash
pnpm install
pnpm dev        # 启动开发服务器 → http://localhost:5173
pnpm test:run   # 运行 44 个测试
pnpm build      # 生产构建 → dist/
```

## 技术栈

React 18 · TypeScript · Vite · Tailwind CSS · Zustand · React Router · Dexie.js (IndexedDB) · Web Audio API · Vitest

## 项目结构

```
src/
├── core/           # 纯逻辑引擎（零 UI 依赖）
│   ├── typing-engine.ts
│   ├── analysis-engine.ts
│   ├── content-manager.ts
│   ├── storage-manager.ts
│   └── sound-manager.ts
├── components/     # 共享 UI 组件
├── pages/          # 6 个页面
├── stores/         # Zustand 状态管理
├── hooks/          # 自定义 hooks
├── data/           # 课程数据
├── db/             # Dexie 数据库定义
└── types/          # TypeScript 类型
```

## 差异化

- **弱项智能分析** — 精确到每个按键的错误率追踪，自动生成针对性练习
- **小鹤双拼教程** — 市面上唯一内置双拼教学的打字工具
- **英文·拼音·双拼·代码** — 四种输入模式，共享统一分析引擎
- **心流优先** — iA Writer 式的极简设计，克制的反馈，不打断打字节奏
