# ClothesHub 本地开发与落地指南（SQLite 开发模式）

> 本文档记录「从零落地」过程中数据库与本地运行的关键决策与操作步骤。
> 审计与缺陷清单见同目录 `AUDIT_REPORT.md`。

## 1. 数据库：开发模式 SQLite

项目原 `server/prisma/schema.prisma` 使用 `provider = "mysql"`，并硬编码了一组**不可达的远程 MySQL + 明文密钥**。
为让项目「零外部依赖即可跑起来」，已切换为 SQLite 开发库：

- `server/prisma/schema.prisma`：`provider = "sqlite"`，并清除全部 `@db.*` 原生类型属性（SQLite 不支持）。
  由于原 schema 未使用 Prisma `enum` 块（状态均为 `Int`/`String` + 注释），逻辑层无需改动；`shared/src/enums.ts` 的 TS 常量镜像保持不变。
- `server/.env`：`DATABASE_URL="file:./dev.db"`（库文件位于 `server/prisma/dev.db`）。
- 原 MySQL 产物已备份，便于回退：
  - `server/prisma/schema.mysql.prisma`（原始 MySQL schema）
  - `server/prisma/migrations_mysql_backup/`（原始 MySQL 迁移）

### 重建 / 重置开发库
```bash
cd server
npx prisma db push          # 按 schema 建表（已执行，dev.db 已生成）
npx tsx prisma/seed.ts      # 灌入演示数据（已执行）
# 如需清空重来：rm server/prisma/dev.db 后重复上面两步
```

### 切换回 MySQL（生产/云端）
1. 把 `schema.prisma` 的 `provider` 改回 `"mysql"`，并恢复 `@db.*` 原生类型（参考 `schema.mysql.prisma`）。
2. `server/.env` 的 `DATABASE_URL` 改为你的 MySQL 8 连接串。
3. 执行 `npx prisma migrate dev` 或 `npx prisma db push` 重建表结构。
> 注意：SQLite 与 MySQL 在部分类型/函数上有差异，回退后建议跑一遍 `prisma validate` 与接口联调。

## 2. 启动方式

### 后端（Koa + Prisma）
```bash
cd server
npm install
npm run dev      # nodemon 热重载，监听 http://localhost:3000
# 生产：npm run build && npm start
```
`server/src/config/env.ts` 通过 dotenv 自动加载 `.env`，无需手动注入环境变量。

### 管理后台（admin-web，Vite + React + AntD）
```bash
cd admin-web
npm install
npm run dev      # Vite，默认 http://localhost:5173
```
前端 `src/services/api.ts` 的 `baseURL` 直连 `http://localhost:3000/api/admin`，本地联调无需额外代理。

### 小程序（merchant-miniapp / user-miniapp，Taro）
```bash
cd merchant-miniapp && npm install && npm run dev:weapp
cd user-miniapp     && npm install && npm run dev:weapp
```
> 小程序需在「微信开发者工具」中打开 `dist` 目录运行；本机无模拟器环境，已通过 `tsc --noEmit` 类型校验（零报错），但未做真实运行验证。

## 3. 种子演示账号
| 角色 | 账号 | 密码 |
| --- | --- | --- |
| 平台管理员 | `admin` | `admin123` |
| 商家租户 | `T001` 童趣童装 / `T002` 优雅女装 / `T003` | `123456` |
| 普通用户 | 见 `prisma/seed.ts`（手机号等） | — |

## 4. 已验证（落地证据）
- **后端 + SQLite**：`GET /health` 返回 `status: ok`；`POST /api/admin/auth/login` 返回 JWT（证明 DB 查询 + bcrypt 校验链路打通）。
- **admin-web**：`vite build` 成功（3112 模块，产物 `dist/`）；`vite dev` 正常服务页面（标题「ClothesHub - 平台管理后台」）。
- **四端类型校验**：`server` / `admin-web` / `merchant-miniapp` / `user-miniapp` 均 `tsc --noEmit` 零报错。

## 5. 剩余工作（四端补齐到可演示）
- [x] 工程化阻断修复（`@clotheshub/shared` 接入、service 相对路径、TS6 兼容、React 18/19 版本对齐）
- [x] SQLite 开发库 + 种子数据 + 后端可启动
- [x] admin-web 可构建 / 可起
- [ ] 两个小程序在微信开发者工具中真实运行联调（本机受限，仅类型校验）
- [ ] 各端演示级数据打通：admin 看板/租户审核对接真实接口；小程序首页拉取 banner / 商品 / 活动
- [ ] 端到端冒烟测试与基础单测补齐
- [ ] 文档与实现对齐（现有 100KB+ 文档需裁剪/更新，避免继续脱节）
