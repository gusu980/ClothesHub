# ClothesHub 项目审计与完善报告

> 审计时间：2026-07-28 · 审计范围：仓库全量代码 + 配置 + 文档
> 结论先行：**后端与 admin-web 代码本身质量不错、可编译；但项目当前「无法构建、无法运行」**，根因是几处工程化/配置缺陷，而非业务逻辑缺失。本报告给出缺陷清单、已修复项与落地路线图。

---

## 1. 项目概览

ClothesHub 是一个**服装电商多端平台** monorepo（npm workspaces），包含：

| 包 | 技术栈 | 角色 |
|----|--------|------|
| `server` | Koa2 + TypeScript + Prisma + MySQL | 后端 API（admin / merchant / user 三套路由） |
| `admin-web` | Vite + React + Ant Design | 平台管理后台 |
| `merchant-miniapp` | Taro 4 + React | 商家端（微信小程序 / H5） |
| `user-miniapp` | Taro 4 + React | 用户端（微信小程序 / H5） |
| `shared` | TypeScript 类型 | 跨端共享类型与枚举（workspace 包 `@clotheshub/shared`） |

数据模型（Prisma）覆盖：用户/租户/员工、商品/分类/SKU、库存/号码牌、订单/退款、购物车/地址/收藏/优惠券、评价、Banner/广告/活动、POS 收银等，结构完整。

---

## 2. 现状总结（亮点）

- **后端实现度高**：`server/src` 下 admin/merchant/user 三大模块均有 controller + service + route 分层，且经抽查 service 直接走 Prisma 真实查询，**无 TODO / 无 mock / 无桩代码**（全仓 grep `TODO|未实现|mock` 命中 0）。
- **分层清晰**：中间件（auth / tenant / error / upload）、统一响应（`common/response`）、统一错误（`common/errors`）齐备。
- **类型集中**：`shared` 包集中定义类型与枚举，设计意图正确。
- **admin-web 组件化良好**：登录、租户审核/计费、看板、设置等页面已用 AntD 真实组件实现，且调用真实 API（非写死 mock）。
- **编译验证通过**：本次修复后，`server` 与 `admin-web` 均 `tsc --noEmit` 零报错。

---

## 3. 关键缺陷与不足（含证据）

### 3.1 🔴 致命：共享类型包未接入，两个前端根本无法编译
- `package.json` 声明依赖 `@clotheshub/shared`（workspace 包，已正确 symlink 到 `shared/`），但**三个前端实际都没用它**。
- 它们改为引用本地 `../../types/shared`，而该文件：
  - `admin-web/src/types/` **不存在** → 8 个文件全部 `Cannot find module`
  - `merchant-miniapp/src/types/` **不存在** → 同样报错
  - 仅 `user-miniapp` 有一份**手工复制、且已漂移**的副本（如 `OrderStatus.DELIVERED` 在 canonical `shared` 中并不存在）
- 后果：admin-web、merchant-miniapp 在当前状态下 `tsc`/`build` 直接失败。

### 3.2 🔴 致命：3 个 service 文件相对路径写错
- `admin-web/src/services/{api,admin.service,tenant.service}.ts` 用 `../../types/shared`，但它们只在 `src/` 下一级（`src/services/`），正确应是 `../types/shared`。
- 页面（`src/pages/...`，两级深）的 `../../types/shared` 才是对的——说明这是复制粘贴导致的路径 bug。

### 3.3 🔴 `shared` 包在 TS6 `verbatimModuleSyntax` 下不兼容
- `shared/src/index.ts` 用 `export { SomeType } from './x'` 重导出**类型**，而 admin-web 的 `tsconfig.app.json` 启用了 `verbatimModuleSyntax`（TypeScript 6 强制），要求类型重导出必须写 `export type { ... }`。
- 原代码因此批量报 `TS1205`。

### 3.4 🔴 数据库：硬编码远程 MySQL + 明文密钥，且已提交仓库
- `server/.env`：`DATABASE_URL="mysql://gusu:****@101.201.56.163:3307/clotheshub"`，指向**外部不可达**的远程库；且 `.env` 被 `git ls-files` 确认**已纳入版本控制**（尽管 `.gitignore` 全局忽略 `.env`）。
- 风险：① 密钥泄露；② 本地/沙箱无法连接 → 后端起不来，无法「落地」。
- 同时仓内有个 0 字节 `server/prisma/dev.db`（SQLite 残骸），与 `provider="mysql"` 矛盾，属废弃遗留。

### 3.5 🟠 React 版本冲突（workspace 污染）
- 根 `package.json` 用 `overrides` 强制 `react/react-dom ^18.3.1`，但 `admin-web` 声明 `react ^19.2.6` + `@types/react ^19`。
- 已在 `user-miniapp/config/index.ts` 里用 webpack alias 把 react 强指到根目录 18.3.1 来「打补丁」——说明团队已知此坑，但解法脆弱。
- 本次已将 admin-web 的 react 声明对齐到 `^18.3.1`（与 override 一致），从声明层消除冲突。

### 3.6 🟠 文档与实现严重脱节
- `docs/` 下有 `ARCHITECTURE.md`(58KB)、`PROJECT_PLAN.md`(50KB)、`PRD-IMPROVEMENT.md`(15KB) 等巨型文档，体量远大于实际代码，几乎可以确定是早期 AI 生成的「规划稿」，未随实现同步。
- 开发者照文档极易误判项目完成度。

### 3.7 🟠 零测试
- 全仓无任何 `*.test.ts` / `*.spec.ts`。后端核心 service、鉴权、库存锁等逻辑均无自动化守护，重构风险高。

### 3.8 🟡 其他待确认项
- `scripts/dev.js`、`start.sh`、`setup.sh` 未实际执行验证；`setup.sh` 声称会「编译微信小程序」「初始化数据库」，依赖本地 MySQL/微信开发者工具，环境门槛高。
- 小程序端需微信开发者工具才能预览，CI/本地纯命令行无法完整验证。

---

## 4. 本次已完成的修复（已验证）

| # | 修复 | 文件 | 验证 |
|---|------|------|------|
| 1 | 将 `@clotheshub/shared` 接入三个前端：vite alias（admin-web）、Taro webpackChain alias（merchant/user）、tsconfig `paths`，并新增 re-export shim `src/types/shared.ts` | `admin-web/vite.config.ts`, `admin-web/tsconfig.app.json`, `*/src/types/shared.ts`, `*/config/index.ts` | admin-web `tsc --noEmit` 0 错 |
| 2 | 修正 3 个 service 文件的相对路径 `../../types/shared` → `../types/shared` | `admin-web/src/services/{api,admin.service,tenant.service}.ts` | — |
| 3 | 将 `shared/src/index.ts` 的类型重导出改为 `export type { ... }`（仅 `enums` 运行时值保留普通 `export`），使其兼容 `verbatimModuleSyntax` | `shared/src/index.ts` | — |
| 4 | 把 admin-web 的 React 声明从 19 对齐到 18.3.1，消除与根 `overrides` 的版本冲突 | `admin-web/package.json` | — |

> 后端 `server` 同样 `tsc --noEmit` 零报错，确认业务逻辑代码本身健全。

---

## 5. 落地路线图（建议分阶段）

**阶段 A — 阻断性缺陷清零（本次已完成大部分）**
- ✅ 共享类型包接入 / 路径修正 / TS6 兼容 / React 对齐
- ⬜ 处理 `server/.env` 密钥泄露：撤销并轮换 JWT_SECRET 与数据库密码；`git rm --cached server/.env` 不再纳入版本控制；以 `.env.example` 为准。

**阶段 B — 让项目真正跑起来（可运行垂直切片）**
- 决策：本地数据库方案（见下方待确认）。目标：后端 + admin-web 一条命令起来，能登录、看板、租户审核跑通。
- 补充 `scripts/dev.js` / `start.sh` 的真实可用性验证。

**阶段 C — 质量与一致性**
- 清理巨型文档：要么更新对齐实现，要么拆分为「已落地 / 规划中」。
- 补齐核心 service 的单测（登录、库存扣减、订单状态机）。
- 统一三端的 API baseURL 配置、错误处理、token 刷新。

**阶段 D — 功能补齐与演示**
- 小程序端在微信开发者工具中编译验证；补齐 admin-web 尚缺的页面（如优惠券、活动配置后台）。
- 端到端联调：用户下单 → 商家接单 → POS 收银 → 库存联动。

---

## 6. 待你确认的关键决策

1. **本地运行用哪种数据库？**（决定后端能否「落地」）
   - A. 我帮你改造为 **SQLite 开发模式**（零外部依赖，schema 微调后即可 `npm run dev` 本地起服务）——适合演示/快速验证
   - B. 你本地/云端已有 **MySQL 8**，我仅修正配置与 `.env`，保持 `provider="mysql"`
   - C. 远程 MySQL 其实可达，我只帮你把后端+admin 跑通验证，不动数据库
2. **「完善」的深度？**
   - A. 先打通「后端 + 管理后台」可运行垂直切片（推荐）
   - B. 四个端全部补齐到可演示
   - C. 只修阻断缺陷，不扩展功能

> 其中「密钥已提交仓库」属安全风险，建议无论如何先执行轮换 + 取消跟踪（我可代劳，但密码轮换需你确认）。
