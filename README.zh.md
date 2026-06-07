# ZStore

> **macOS 应用商店** — 基于 Homebrew 与 GitHub Releases，由 Tauri v2 + Next.js 15 构建。

[English](./README.md)

![ZStore 截图](./zstore_snapshot_01.png)

---

## 简介

ZStore 是一款原生 macOS 桌面应用，为软件的发现、安装与管理提供美观、可搜索的图形界面，支持两大软件来源：

- **Brew** — 浏览 Homebrew casks（GUI 应用）和 formulas（命令行工具），一键安装 / 升级 / 卸载，并管理 brew 服务。
- **GitHub** — 精选 100+ 款通过 GitHub Releases 分发的 macOS 应用。

所有数据均缓存至本地 SQLite 数据库，每次启动瞬间加载，断网也可使用。

---

## 功能特性

| 功能 | 说明 |
|---|---|
| 🍺 **Homebrew 集成** | 浏览 casks + formulas，一键安装 / 升级 / 卸载 |
| 🐙 **GitHub Releases** | 精选 100+ 款跨 15 个分类的 macOS 应用 |
| ⚡ **即时启动** | SQLite 缓存，启动无需等待 |
| 🔍 **搜索与筛选** | 全文搜索、分类筛选、收藏夹 |
| 📦 **已安装视图** | 查看所有已安装包及版本信息 |
| 🆙 **更新视图** | 一键"全部升级"过时软件包 |
| ⚙️ **服务管理** | 启动 / 停止 / 重启 brew 服务 |
| 🗂️ **网格 & 列表视图** | 在卡片网格与紧凑列表之间切换 |
| 💾 **详情缓存** | 应用详情面板内容按 App 缓存至 SQLite |
| 🎨 **简洁 UI** | Shadcn/UI + Tailwind CSS + Lucide 图标 |

---

## 技术栈

| 层级 | 技术 |
|---|---|
| 桌面壳 | [Tauri v2](https://v2.tauri.app/)（Rust） |
| 前端 | [Next.js 15](https://nextjs.org/) — 静态导出（`output: 'export'`） |
| UI 组件 | [shadcn/ui](https://ui.shadcn.com/) + [Tailwind CSS v4](https://tailwindcss.com/) |
| 图标 | [Lucide React](https://lucide.dev/) |
| 状态管理 | [Zustand](https://zustand-demo.pmnd.rs/)（含 `persist` 中间件） |
| 数据库 | [tauri-plugin-sql](https://github.com/tauri-apps/plugins-workspace/tree/v2/plugins/sql)（SQLite） |
| Brew IPC | Tauri `invoke` → Rust `tokio::process::Command` |

---

## 快速开始

### 环境要求

- **macOS**（需已安装 Homebrew）
- [Node.js](https://nodejs.org/) ≥ 18
- [Rust](https://rustup.rs/)（stable 工具链）
- [pnpm](https://pnpm.io/) — `npm install -g pnpm`

### 开发模式

```sh
pnpm install
pnpm tauri dev
```

此命令会在 `localhost:3000` 启动 Next.js 开发服务器，并自动打开 Tauri 窗口。

### 生产构建

```sh
pnpm tauri build
```

签名后的 `.dmg` / `.app` 产物位于 `src-tauri/target/release/bundle/`。

### 指定架构构建

```sh
# Apple Silicon
pnpm tauri build --target aarch64-apple-darwin

# Intel
pnpm tauri build --target x86_64-apple-darwin
```

---

## 项目结构

```
zstore/
├── src/                     # Next.js 前端
│   ├── app/                 # App Router 页面
│   ├── components/          # UI 组件（Sidebar、AppGrid、AppDetailPanel…）
│   ├── hooks/               # useAppLoader — 数据获取与数据库缓存
│   └── lib/
│       ├── brew.ts          # Homebrew 数据拉取（formulae.brew.sh API）
│       ├── brew-ipc.ts      # Tauri IPC 封装（安装 / 升级 / 卸载…）
│       ├── github.ts        # GitHub Releases 拉取 + 静态应用列表
│       ├── github-apps.ts   # 精选 100+ macOS GitHub 应用列表
│       ├── db.ts            # SQLite 工具函数（kvGet / kvSet / 应用详情缓存）
│       ├── store.ts         # Zustand 全局状态
│       ├── categories.ts    # 15 个应用分类（含 Lucide 图标名）
│       └── types.ts         # 共享 TypeScript 类型
└── src-tauri/               # Tauri / Rust 后端
    ├── src/lib.rs           # brew_* Tauri 命令 + SQL 插件初始化
    ├── Cargo.toml
    └── capabilities/
        └── default.json     # Tauri v2 权限配置
```

---

## 数据来源

### Homebrew

从 [Homebrew formulae 官方 API](https://formulae.brew.sh/api/) 拉取：
- `https://formulae.brew.sh/api/cask.json` — 全部 casks
- `https://formulae.brew.sh/api/formula.json` — 全部 formulas

结果缓存至 SQLite（`kv_cache` 表，键为 `brew-cask` / `brew-formula`），**TTL：6 小时**。

### GitHub

精选列表维护于 `src/lib/github-apps.ts`（100+ 款应用）。首次加载时静态列表立即展示；后台任务会调用 GitHub API 补充实时发布版本及 Star 数（受未认证 API 60 次/小时限速约束）。

---

## 快捷操作

| 操作 | 方式 |
|---|---|
| 搜索 | 点击顶部搜索框 |
| 切换来源空间 | 点击侧边栏 **Brew** / **GitHub** 标签 |
| 切换视图 | 点击顶部工具栏的网格 / 列表图标 |
| 刷新数据 | 点击 ↺ 刷新按钮；可单独刷新指定来源 |
| 查看应用详情 | 点击任意应用卡片 |
| 收藏 | 在详情面板点击 ★ 按钮 |
| 关闭详情 | 点击详情面板的 × 或点击其他区域 |

---

## 开源协议

MIT © 2025
