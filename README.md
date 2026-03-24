# 岐黄 · 中医 App

基于 React Native + Expo + Claude AI 的中医学习与智能问诊应用。

## 项目结构

```
tcm-app/
├── app/                     # Expo Router 路由（基于文件）
│   ├── _layout.tsx          # 根布局（QueryClient + SafeArea + GestureHandler）
│   ├── (tabs)/              # Tab 导航组（底部 Tab 栏）
│   │   ├── _layout.tsx      # Tab 布局（6个 Tab）
│   │   ├── index.tsx        # 首页（节气养生 + 快捷入口 + 每日药材）
│   │   ├── herbs.tsx        # 药材库（搜索 + 分类 + 列表）
│   │   ├── formula.tsx      # 配方库
│   │   ├── diagnosis.tsx    # AI 问诊（Claude 对话）
│   │   ├── acupoint.tsx     # 穴位图谱（3D，后期开发）
│   │   └── profile.tsx      # 个人中心
│   ├── herb/[id].tsx        # 药材详情页（动态路由）
│   └── formula/[id].tsx     # 配方详情页
│
├── components/
│   ├── ui/                  # 通用 UI 组件
│   │   ├── Button.tsx       # 按钮（primary / secondary / ghost / danger）
│   │   ├── Card.tsx         # 卡片容器
│   │   └── Badge.tsx        # 标签（多色）
│   ├── herbs/               # 药材相关组件（待开发）
│   └── common/              # 公共组件
│
├── constants/
│   └── theme.ts             # 主题系统（色彩 / 间距 / 圆角 / 阴影）
│
├── store/
│   └── useAppStore.ts       # Zustand 状态管理
│                            # - useUserStore（用户 + 收藏）
│                            # - useSearchStore（搜索）
│                            # - useDiagnosisStore（问诊会话）
│                            # - useUIStore（主题切换）
│
├── hooks/
│   ├── useHerbs.ts          # React Query 药材数据钩子
│   └── useDiagnosis.ts      # AI 问诊钩子
│
├── types/
│   └── index.ts             # 全局 TypeScript 类型定义
│
├── database/
│   ├── schema.sql           # PostgreSQL 完整数据库 Schema
│   └── localDb.ts           # SQLite 本地数据库（离线支持）
│
└── backend/                 # Fastify 后端服务
    └── src/
        ├── index.ts         # 服务入口
        └── routes/
            ├── herbs.ts     # 药材 RESTful API
            └── diagnosis.ts # AI 问诊 API（集成 Claude）
```

## 🚀 快速开始

### 移动端

```bash
# 安装依赖
npm install

# 启动开发服务器
npx expo start

# iOS 模拟器
npx expo start --ios

# Android 模拟器
npx expo start --android
```

### 后端服务

```bash
cd backend
npm install

# 配置环境变量
cp .env.example .env
# 填写 ANTHROPIC_API_KEY、DATABASE_URL 等

# 启动开发服务器
npm run dev
```

## 🎨 主题色彩

| 颜色 | 变量 | 用途 |
|------|------|------|
| 朱砂红 `#C0392B` | `Colors.vermilion` | 主品牌色、CTA按钮 |
| 玉石绿 `#1A7A4A` | `Colors.jade` | 辅助色、药材标签 |
| 琥珀金 `#D4A017` | `Colors.amber` | 点缀色、温性标签 |
| 墨黑 `#1C1C1E` | `Colors.ink` | 主文字 |
| 宣纸白 `#FDF6E3` | `Colors.parchment` | 主背景 |

## 📦 核心依赖

| 用途 | 库 |
|------|-----|
| 导航 | expo-router |
| 状态管理 | zustand |
| 数据请求 | @tanstack/react-query + axios |
| 本地存储 | expo-sqlite + async-storage |
| AI | @anthropic-ai/sdk (Claude) |
| 后端 | fastify + @fastify/postgres |

## 📌 下一步开发计划

- [ ] 药材详情页（`app/herb/[id].tsx`）
- [ ] 配方库完整实现（配方列表 + 君臣佐使展示）
- [ ] 全局搜索（跨药材/配方/穴位）
- [ ] 对症下药（症状 → 方剂推荐）
- [ ] 穴位图谱（Three.js 3D 人体模型）
- [ ] 医案浏览与收藏
- [ ] 用户系统（登录/注册/云同步）
- [ ] 深色模式
- [ ] 离线数据同步策略

---

## 🏗️ NestJS 后端结构

```
backend/src/
├── main.ts                     # 启动入口（Fastify 适配器 + Swagger + Pipe）
├── app.module.ts               # 根模块（TypeORM · Redis · Throttler）
│
├── auth/                       # 认证模块
│   ├── auth.module.ts
│   ├── auth.service.ts         # 登录 · 注册 · JWT 签发
│   ├── auth.controller.ts      # POST /auth/register · /auth/login
│   ├── guards/
│   │   ├── jwt-auth.guard.ts   # JWT 保护路由
│   │   └── local-auth.guard.ts # 本地策略（用户名密码）
│   └── strategies/
│       ├── jwt.strategy.ts
│       └── local.strategy.ts
│
├── herbs/                      # 药材模块
│   ├── herb.entity.ts          # TypeORM Entity（PostgreSQL）
│   ├── herbs.service.ts        # 业务逻辑（分页 · 筛选 · 分类）
│   ├── herbs.controller.ts     # REST API（GET /herbs · /herbs/:id）
│   ├── herbs.module.ts
│   └── dto/
│       └── herb-query.dto.ts   # 查询参数 DTO（class-validator）
│
├── diagnosis/                  # AI 问诊模块
│   ├── diagnosis-session.entity.ts
│   ├── diagnosis-message.entity.ts
│   ├── diagnosis.service.ts    # 调用 Claude API · 保存会话
│   ├── diagnosis.controller.ts
│   ├── diagnosis.module.ts
│   └── dto/
│       └── create-message.dto.ts
│
├── search/                     # 全局搜索
│   ├── search.service.ts       # 跨表搜索（药材/方剂/穴位）
│   ├── search.controller.ts    # GET /search?q=xxx
│   └── search.module.ts
│
├── users/                      # 用户模块
│   ├── user.entity.ts
│   ├── users.service.ts
│   └── users.module.ts
│
└── formulas/                   # 方剂模块（待开发）
    └── formulas.module.ts
```

### API 路由汇总

| Method | Path | 描述 |
|--------|------|------|
| POST | /api/v1/auth/register | 注册 |
| POST | /api/v1/auth/login | 登录（返回 JWT） |
| GET | /api/v1/herbs | 药材列表（分页+筛选） |
| GET | /api/v1/herbs/:id | 药材详情 |
| GET | /api/v1/herbs/categories | 药材分类列表 |
| POST | /api/v1/diagnosis/sessions | 创建问诊会话 |
| POST | /api/v1/diagnosis/sessions/:id/messages | 发消息（AI 回复） |
| GET | /api/v1/diagnosis/sessions/:id | 获取会话历史 |
| GET | /api/v1/search?q=xxx | 全局搜索 |
