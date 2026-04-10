# 设计文档：多框架性能与渲染对比 Monorepo

> **状态**：已审核  
> **日期**：2026-04-10  
> **版本**：v2.0（基于原始架构文档 + 头脑风暴增强）

---

## 1. 项目愿景与目标

本项目通过搭建一个 Monorepo，平行对比 **Next.js Pages Router**、**Next.js App Router** 以及 **TanStack Start** 三大主流/前沿 React 框架。通过真实业务场景，重点验证以下核心维度：

- **Monorepo 工程化**：pnpm workspace 依赖管理与 Turborepo 任务调度
- **渲染层性能瓶颈（Performance）**：长任务分析、主线程阻塞排查、React 运行时优化、**React Compiler 自动优化效果对比**
- **服务端架构与缓存（Architecture & Cache）**：Next.js 16 显式 `"use cache"` 模型对比 TanStack Query 全栈类型安全缓存控制
- **量化性能基准**：通过结构化指标和工具链实现可复现、可对比的性能度量

---

## 2. 技术栈与版本锁定

| 技术 | 版本 | 备注 |
|:---|:---|:---|
| Node.js | 22 LTS | 统一运行时 |
| pnpm | 9.x | Monorepo 包管理 |
| Turborepo | latest | 并行构建与全局缓存 |
| React | 19.2 | View Transitions, `<Activity />`, `useEffectEvent` |
| React Compiler | stable (内置于 Next.js 16) | 自动 memoization，作为对比维度 |
| Next.js | 16.2+ | `"use cache"`, `proxy.ts`, Turbopack 默认, PPR |
| TanStack Start | RC (锁定具体版本) | 全栈类型安全，API 已稳定 |
| TanStack Router | latest | 文件路由 + 嵌套布局 |
| TanStack Query | v5 | 客户端缓存与数据同步 |
| TypeScript | 5.x | 全局类型安全 |
| ESLint | 9.x (flat config) | 统一代码规范 |
| Prettier | 3.x | 统一格式化 |
| Tailwind CSS | 4.x | 原子化样式 |
| Hono | latest | 共享 Mock API 服务 |

### ⚠️ TanStack Start 风险声明

TanStack Start 当前处于 **Release Candidate** 阶段，尚未发布正式 v1.0。API 已被认为稳定，但：
- 必须在 `package.json` 中**锁定到具体版本号**（不使用 `^` 或 `~`）
- 需要持续关注上游 breaking changes
- 已有团队在生产环境中使用

---

## 3. Monorepo 目录结构

```text
/
├── apps/
│   ├── next-pages/            # Next.js 16 Pages Router 子项目 (port: 3001)
│   ├── next-app/              # Next.js 16 App Router 子项目 (port: 3002)
│   └── tanstack-start/        # TanStack Start 子项目 (port: 3003)
├── packages/
│   ├── ui/                    # 共享组件库 (Tailwind CSS + Shadcn UI)
│   ├── mock-server/           # 共享 Mock API 服务 (Hono, port: 4000)
│   ├── perf-utils/            # 性能度量工具集
│   ├── config-typescript/     # 共享 TS 配置
│   └── config-eslint/         # 共享 ESLint 配置
├── docs/
│   ├── superpowers/
│   │   └── specs/             # 设计文档
│   └── benchmarks/            # 性能基准测试报告 (JSON + 截图)
├── package.json               # 根 package.json（workspace scripts）
├── pnpm-workspace.yaml
├── turbo.json
├── .nvmrc                     # Node.js 22
└── .gitignore
```

### 端口规划（支持同时启动）

| 服务 | 端口 |
|:---|:---|
| `apps/next-pages` | 3001 |
| `apps/next-app` | 3002 |
| `apps/tanstack-start` | 3003 |
| `packages/mock-server` | 4000 |

---

## 4. 核心业务路由与场景设计

三个子项目均实现以下三个核心路由页面，保证对比的一致性。

### 4.1 `/` (Home - 导航主页)

**功能**：入口页面，提供前往 `/employees` 和 `/dashboard` 的全局导航。

**考察点**：
- 验证路由切换时全局 Layout（侧边栏/顶部导航）的**状态保留**情况
- Pages Router 的 Layout 重渲染痛点 vs App Router 嵌套布局 vs TanStack Router 嵌套路由
- React 19.2 的 `<Activity />` 原语（类似 Vue `<keep-alive>`，隐藏 UI 时保持状态）对 Layout 状态保持的影响——三个框架均可使用

### 4.2 `/employees` (性能优化靶场：长列表与表单交互)

**UI 布局**：经典"左右分栏"。左侧为员工长列表（5000+ 数据），右侧为员工信息编辑表单（受控组件）。

**核心目标**：**刻意制造主线程阻塞与渲染卡顿，然后逐步优化并量化每一步的效果。**

#### 缺陷注入规则（阶段 1 基线版本）

1. **状态提升**：将右侧表单的 `inputValue` 和左侧的 `listData` 提升至共同父组件统一管理
2. **计算加重**：每个列表项内部添加复杂同步计算（如对时间戳进行 1000 次循环解析）
3. **禁用优化**：严禁使用虚拟滚动、`React.memo`、`useTransition`、防抖

#### 四阶段优化路径（含 React Compiler 对比）

```
阶段 1: 基线
  - React Compiler OFF
  - 无任何优化
  - 注入所有缺陷
  → 录制性能数据 → 保存 benchmark

阶段 2: 手动优化
  - React Compiler OFF
  - 应用: 组件拆分 + 状态下放 + React.memo + useTransition
  - 引入 @tanstack/react-virtual 虚拟列表
  → 录制性能数据 → 保存 benchmark

阶段 3: Compiler 自动优化
  - React Compiler ON
  - 移除手动 React.memo（保留虚拟列表）
  - 观察 Compiler 能否达到等同或更优效果
  → 录制性能数据 → 保存 benchmark

阶段 4: 最优方案
  - React Compiler ON + 虚拟列表 + useTransition
  - 最终最优组合
  → 录制性能数据 → 生成对比报告
```

### 4.3 `/dashboard` (数据流与缓存验证靶场：系统监控看板)

**UI 布局**：多个相互独立的数据区块，每个区块**必须展示"数据生成时间戳"**，作为缓存是否命中的视觉证据。

#### 区块 A：全站总访问量（静态/缓存数据）

| 框架 | 实现方式 | 验证目标 |
|:---|:---|:---|
| `next-app` | `"use cache"` + `cacheLife('hours')` | Next.js 16 显式缓存 opt-in 机制 |
| `next-pages` | `getStaticProps` + `revalidate` (ISR) | 传统增量静态再生成 |
| `tanstack-start` | `queryOptions` + `staleTime: Infinity` | TanStack Query 客户端缓存控制 |

#### 区块 B：当前登录用户动态（动态数据）

| 框架 | 实现方式 | 验证目标 |
|:---|:---|:---|
| `next-app` | 读取 Cookie/Header（动态函数），连续两次相同 fetch | 默认动态渲染 + Request Memoization 自动去重 |
| `next-pages` | `getServerSideProps` + 读取 `req.cookies` | 每次请求都重新执行 |
| `tanstack-start` | `loader` + `queryOptions` + 短 `staleTime` | loader 预取 + Query 缓存窗口 |

#### 区块 C：手动刷新控制器（数据变更触发器）

| 框架 | 实现方式 | 验证目标 |
|:---|:---|:---|
| `next-app` | Server Action + `revalidateTag()` | 按需标签级缓存失效 |
| `next-pages` | Client-side fetch + `router.replace()` | 客户端触发页面刷新 |
| `tanstack-start` | `$server` 函数 + `queryClient.invalidateQueries()` | 类型安全 RPC + 精准查询失效 |

---

## 5. 各框架差异化实现要求

### `apps/next-pages` — 传统参照物

1. 使用 `getServerSideProps` / `getStaticProps` 获取 `/dashboard` 数据
2. 暴露跨页面跳转时 Layout 状态丢失的缺陷
3. 不使用 `"use cache"`（Pages Router 不支持）
4. React Compiler 开关对比仍然适用

### `apps/next-app` — 深度验证 Next.js 16 新特性

1. Server Components 与 Client Components 的边界划分（`"use client"` 最小化）
2. `/dashboard` 使用 `"use cache"` + `cacheLife()` + `cacheTag()` 进行显式缓存控制
3. 使用 Server Actions 处理按需刷新
4. 启用 `cacheComponents: true` in `next.config.ts`
5. 使用 `proxy.ts`（而非已废弃的 `middleware.ts`）
6. React Compiler 开关对比

### `apps/tanstack-start` — 全栈类型安全

1. 使用 TanStack Query 接管 `/dashboard` 数据拉取与缓存（`queryOptions` + `loader`）
2. 按需刷新使用 `queryClient.invalidateQueries()` 实现
3. 表单提交与 API 通信使用 `$server` 函数（端到端类型安全 RPC）
4. 展示 TanStack Router 的嵌套路由与 Layout 状态保持优势
5. React Compiler 开关对比

---

## 6. 共享包设计

### 6.1 `packages/mock-server` (Hono)

独立的轻量 HTTP 服务，为三个 app 提供统一的 Mock API。

**端点设计**：

| 端点 | 方法 | 功能 | 响应特征 |
|:---|:---|:---|:---|
| `GET /api/employees` | GET | 返回 5000+ 员工列表 | 包含 `generatedAt` 时间戳 |
| `GET /api/employees/:id` | GET | 返回单个员工详情 | — |
| `PUT /api/employees/:id` | PUT | 更新员工信息 | 模拟 200ms 延迟 |
| `GET /api/stats/total-visits` | GET | 全站总访问量（静态数据） | 包含 `generatedAt`，支持 `?delay=ms` 参数 |
| `GET /api/stats/user-activity` | GET | 当前用户动态（读 Cookie） | 包含 `generatedAt`，每次请求生成新时间戳 |
| `POST /api/stats/refresh` | POST | 触发数据刷新 | 更新内存中的数据版本 |

**设计要点**：
- 所有响应体包含 `generatedAt: string` 字段（ISO 时间戳），用于**肉眼验证缓存命中**
- 支持 `?delay=<ms>` 查询参数模拟网络延迟
- 使用 `@faker-js/faker` 生成一致性伪数据（固定 seed）

### 6.2 `packages/ui` (共享组件库 — Shadcn UI)

以 **Shadcn UI** 作为基础设计系统，搭配 Tailwind CSS 4。Shadcn 采用"复制到本地"模式（非 npm 依赖），组件源码完全可控，适合 Monorepo 共享。

**Shadcn 基础组件（直接使用）**：
- `Button`, `Input`, `Label`, `Badge`, `Separator`
- `Table` (用于员工列表的表格展示)
- `Card`, `CardHeader`, `CardContent`, `CardFooter` (Dashboard 区块容器)
- `Sheet` / `Sidebar` (全局导航侧边栏)
- `Tabs` (Dashboard 数据区块切换)
- `Skeleton` (加载态占位)

**业务组件（基于 Shadcn 封装）**：
- `AppLayout` — 侧边栏 + 主内容区，基于 Shadcn `Sidebar`
- `EmployeeList` — 纯展示组件，基于 Shadcn `Table`，接收 data prop
- `EmployeeForm` — 受控表单，基于 Shadcn `Input` / `Label` / `Button`
- `DashboardCard` — 数据区块容器，基于 Shadcn `Card`，**内置 `generatedAt` 时间戳显示**
- `PerfOverlay` — 开发时浮窗，实时显示 INP / Long Tasks 计数（自研，非 Shadcn）

**初始化方式**：
```bash
cd packages/ui
npx shadcn@latest init
npx shadcn@latest add button input label badge card table sidebar skeleton tabs separator
```

### 6.3 `packages/perf-utils` (性能度量工具集)

为三个 app 提供统一的性能采集与报告能力。

**导出内容**：

```typescript
// 核心采集
export { PerfReporter } from './reporter'      // React 组件，注入 app 根部
export { measureINP } from './metrics/inp'      // INP 采集
export { measureLCP } from './metrics/lcp'      // LCP 采集
export { measureFCP } from './metrics/fcp'      // FCP 采集
export { measureTTFB } from './metrics/ttfb'    // TTFB 采集
export { observeLongTasks } from './metrics/long-tasks'  // Long Tasks 监听

// React 专用
export { onRenderCallback } from './react/profiler'  // React Profiler onRender

// 报告输出
export { generateReport } from './report'       // 生成 benchmark JSON
export type { BenchmarkReport } from './types'   // 类型定义
```

### 6.4 `packages/config-typescript`

共享 `tsconfig.json` 基础配置。

### 6.5 `packages/config-eslint`

共享 ESLint 9 flat config。

---

## 7. 量化性能指标体系

### 7.1 核心指标定义

| 指标 | 定义 | 合格阈值 | 测量工具 |
|:---|:---|:---|:---|
| **INP** (Interaction to Next Paint) | 用户交互到下一帧绘制的延迟 | ≤ 200ms (good) | `web-vitals` |
| **Long Tasks 计数** | 主线程 > 50ms 的任务数量 | 趋势下降 | `PerformanceObserver('longtask')` |
| **Long Tasks 最大耗时** | 最长单个任务的毫秒数 | < 100ms (优化后) | `PerformanceObserver('longtask')` |
| **React Render Duration** | 组件树渲染耗时（ms） | 趋势下降 | React Profiler `onRender` |
| **React Commit Count** | 无效重渲染次数 | 趋势下降 | React Profiler `onRender` |
| **FCP** (First Contentful Paint) | 首次内容绘制 | ≤ 1.8s | `web-vitals` |
| **LCP** (Largest Contentful Paint) | 最大内容绘制 | ≤ 2.5s | `web-vitals` |
| **TTFB** (Time to First Byte) | 首字节时间 | ≤ 800ms | `web-vitals` |
| **JS Bundle Size** | 客户端 JavaScript 总大小 | 记录对比 | 构建输出分析 |

### 7.2 Benchmark 数据格式

每次性能测试输出结构化 JSON 文件到 `docs/benchmarks/`：

```jsonc
// docs/benchmarks/next-app-employees-phase1.json
{
  "app": "next-app",
  "route": "/employees",
  "phase": 1,
  "phaseLabel": "baseline-no-optimization",
  "compilerEnabled": false,
  "timestamp": "2026-04-10T12:00:00Z",
  "metrics": {
    "inp": { "p50": 580, "p75": 920, "p99": 1400 },
    "longTasks": { "count": 47, "maxDuration": 340, "totalDuration": 5200 },
    "react": { "renderCount": 312, "avgRenderDuration": 45.2, "maxRenderDuration": 340 },
    "vitals": { "fcp": 1200, "lcp": 2800, "ttfb": 120 },
    "bundleSize": { "total": 245000, "gzipped": 78000 }
  },
  "environment": {
    "node": "22.x",
    "browser": "Chrome 130",
    "cpu": "Apple M2",
    "throttling": "4x CPU slowdown"
  },
  "screenshots": [
    "next-app-employees-phase1-flamechart.png",
    "next-app-employees-phase1-profiler.png"
  ]
}
```

### 7.3 测试标准化协议

为保证跨 app、跨阶段数据的可比性：

1. **CPU 节流**：所有测试在 Chrome DevTools 中启用 **4x CPU slowdown**
2. **测试场景固定**：
   - `/employees`：在搜索框中快速连续输入 "John Smith"（10 个字符），录制从第一次按键到最后一帧渲染的全过程
   - `/dashboard`：刷新页面 → 等待加载 → 点击"同步最新数据"按钮 → 观察各区块时间戳变化
3. **重复次数**：每个场景录制 3 次，取中位值
4. **环境记录**：每次测试记录 Node 版本、浏览器版本、CPU 型号、是否启用节流

---

## 8. 执行计划

### Phase 1：基础设施搭建
- 初始化 pnpm workspace + turbo.json
- 创建空的三个子应用目录
- 搭建 packages/config-typescript, packages/config-eslint
- 搭建 packages/mock-server (Hono) 并实现所有 API 端点
- 搭建 packages/perf-utils 核心采集能力

### Phase 2：共享 UI 组件
- 在 packages/ui 中建立 Layout, Button, Input, EmployeeList, EmployeeForm, DashboardCard, PerfOverlay
- 配置 Tailwind CSS 4 跨包共享

### Phase 3：`/employees` 性能靶场
- 三个 app 分别实现 `/` (Home) 和 `/employees`（阶段 1 基线版本，注入缺陷）
- **暂停** → 执行性能录制（阶段 1 基线数据）
- 逐步优化：手动优化 → Compiler ON → 最优方案
- 每步录制性能数据，生成 benchmark JSON + 截图

### Phase 4：`/dashboard` 缓存验证
- 三个 app 分别实现 `/dashboard`
- 按各框架特性完成缓存策略编码
- 通过时间戳对比验证缓存行为

### Phase 5：总结报告
- 汇总所有 benchmark 数据
- 生成跨框架、跨阶段的对比表格和趋势图
- 撰写分析结论
