# ClothesHub 后端部署到 CloudBase 云托管

> 目标：把 `server/`（Koa2 + Prisma）部署到 **CloudBase 云托管（容器型）**，用 **PostgreSQL** 存数据、**云存储**存图片，并拿到 **HTTPS 域名**给两个小程序使用。
>
> 文档日期：2026-10-20

---

## 0. 为什么选 CloudBase 云托管

| 维度 | 说明 |
|---|---|
| 小程序生态内 | 默认访问域名是 **HTTPS + 已备案**，可直接加入小程序「request / downloadFile 合法域名」白名单，一次解决 HTTPS 强制与域名备案两个上线卡点 |
| 运行时匹配 | 容器型服务适合 Koa2 这类**常驻**应用；云函数是无状态的，有冷启动与超时限制，**不适合** Prisma 连接池与文件上传 |
| 后端负担轻 | 本项目无 Redis、无定时任务、无长连接 / WebSocket，迁移成本比一般项目低很多 |
| 存储配套 | 云存储可直接承接图片上传，替代容器本地盘（**容器本地盘不持久**） |

**不选的方案**

- **云函数**：无状态 + 冷启动 + 超时，Prisma 连接池与上传链路都不适配。
- **Vercel / Netlify / Railway**：serverless 或海外节点；小程序要求国内备案域名，国内访问也慢。
- **WorkBuddy 自带云服务**：那套是要把应用**重写**成用它的 REST 数据库接口；本项目是完整 Koa 后端（40+ 接口、多租户、Prisma 关系模型），重写代价远大于上云。

---

## 1. 前置准备

### 1.1 登录 CloudBase

```bash
# 登录（设备码授权，浏览器扫码）
npx @cloudbase/cli login
# 或在 IDE 里用 CloudBase 连接器的 auth 工具
```

### 1.2 开通环境

```bash
npx @cloudbase/cli env list          # 看已有环境
npx @cloudbase/cli env init           # 新建环境
```

> ⚠️ **新建环境默认是 PostgreSQL 模式，没有 MySQL。**
> 本项目已按 PostgreSQL 适配（见第 2 节），直接用默认模式即可。
> 国内站新用户通常可开**体验版**环境（免费），本项目负载极轻（种子数据 7 个商品），体验版足够跑通全流程。

---

## 2. 数据库：PostgreSQL

### 2.1 双引擎 schema 设计

Prisma 的 `datasource.provider` **不支持用环境变量切换**，所以维护两份 schema：

| 文件 | 用途 | provider |
|---|---|---|
| `prisma/schema.prisma` | **唯一真相源**，云端用 | `postgresql` |
| `prisma/schema.sqlite.prisma` | 本地开发用（自动生成，勿手改） | `sqlite` |

两者**只允许差 provider 一行**，由脚本保证：

```bash
npm run prisma:sqlite   # 从主 schema 重新生成 sqlite 变体并校验
npm run prisma:check    # 只校验是否漂移（CI 可挂这个）
```

> 💡 本项目 schema 原本就没有任何 `@db.` 原生类型标注，Decimal / Json 在 PG 上都是原生类型，
> 因此平移 PG 只需改 `provider` 一行，无需改模型。
>
> ⚠️ `prisma/schema.mysql.prisma` 是 **7 月的旧备份**（缺 `openid` / `unionid` / `tryonAdDate` 等新字段），
> **不要直接使用**。

### 2.2 初始化云端数据库

在 CloudBase 控制台 → 数据库 → PostgreSQL 创建一个实例，拿到连接串。然后：

```bash
cd server
export DATABASE_URL="postgresql://user:pass@host:5432/dbname?schema=public&connection_limit=10&pool_timeout=20"

# 建表（用已生成好的迁移 SQL，25 张表 / 52 个索引 / 34 个外键）
npx prisma migrate deploy

# 生成 PG 版 Prisma 客户端（重要：本地生成的是 SQLite 引擎）
npx prisma generate --schema prisma/schema.prisma

# 灌种子数据（可选，首次部署用）
npx tsx prisma/seed.ts
```

> 🔍 **Prisma 客户端是按 provider 编译查询引擎的**：用 sqlite schema 生成的客户端在 PG 上跑不了。
> 本地开发用 `npm run prisma:generate`（生成 SQLite 引擎），
> 云端构建必须用 `npm run prisma:generate:pg` 或 `npx prisma generate --schema prisma/schema.prisma`。

---

## 3. 文件存储：云存储

云托管的**容器本地盘不持久**（重启 / 扩缩容即丢），所以云端必须走云存储。

代码已抽象好（`server/src/common/storage.ts`），由环境变量切换，业务代码无感知：

| `STORAGE_DRIVER` | 落地方式 | 返回的 URL |
|---|---|---|
| `local`（默认，本地开发） | 写磁盘 `uploads/` | 相对路径 `/uploads/xxx.jpg` |
| `cloudbase`（云端） | 写 CloudBase 云存储 | 绝对地址 `https://...` |

前端**无需改动**：两端 `utils/image.ts` 的 `resolveImageUrl()` 已同时支持相对路径（拼 API 主机）与绝对 URL（原样返回）。

云端配置：

```bash
STORAGE_DRIVER=cloudbase
CLOUDBASE_ENV_ID=<环境 ID>
CLOUDBASE_UPLOAD_PREFIX=uploads
```

> 云存储桶默认为**私有读写**，此时 `publicUrl` 返回 403。若要返回可直接访问的 CDN 链接，
> 需在控制台把桶 ACL 设为「公有读」，或在 `CloudBaseStorage.publicUrl()` 里改为长期签名 URL。

---

## 4. 环境变量清单

在 **CloudBase 控制台 → 云托管 → 服务 → 配置 → 环境变量** 中配置：

| 变量 | 云端取值 | 必填 |
|---|---|---|
| `DATABASE_URL` | `postgresql://...` | ✅ |
| `JWT_SECRET` | 随机长字符串 | ✅ |
| `PORT` | `80`（平台注入，保持默认） | ✅ |
| `NODE_ENV` | `production` | ✅ |
| `STORAGE_DRIVER` | `cloudbase` | ✅ |
| `CLOUDBASE_ENV_ID` | 环境 ID | ✅ |
| `CLOUDBASE_UPLOAD_PREFIX` | `uploads` | 可选 |
| `WECHAT_APPID` | 小程序 AppID | 微信登录必需 |
| `WECHAT_APPSECRET` | 小程序 AppSecret | 微信登录必需 |
| `WECHAT_MCH_ID` / `WECHAT_API_KEY` / `WECHAT_NOTIFY_URL` | 微信支付商户配置 | 真实支付必需 |
| `UPLOAD_DIR` | `uploads` | 本地模式才需要 |

> 🔒 密钥只放控制台 / 环境变量，**不要写进仓库**（`server/.env` 已被 gitignore）。

---

## 5. 部署

### 5.1 方式一：CLI（推荐，已配好 `server/cloudbaserc.json`）

```bash
cd server
npx @cloudbase/cli login
npx @cloudbase/cli env init          # 首次：绑定环境，会写入 cloudbaserc.json 的 envId
npx @cloudbase/cli framework deploy   # 部署
```

`server/cloudbaserc.json` 已按 `@cloudbase/framework-plugin-container` 配置好：

- `containerPort: 80`（与 Dockerfile 的 `EXPOSE 80` 一致）
- `mode: "high-availability"`（无冷启动，`minNum: 1`）
- `cpu: 0.5` / `mem: 1` / `maxNum: 3`
- `bumpVersion: true`（每次部署自动递增版本）

> 💰 **省钱选项**：预览/低流量期可把 `mode` 改成 `"low-cost"`（0.25C0.5G，最小副本 0，有冷启动），
> 上线前再切回 `high-availability`（此时需先切模式才能把 `minNum` 调回 1）。

### 5.2 方式二：控制台自定义镜像

```bash
# 构建镜像（CloudBase 云托管为 arm64，本机 Apple Silicon 直接构建即可）
cd server
docker build -t clotheshub-server:latest .

# 推送到 TCR 镜像仓库后，在控制台「云托管 → 新建服务 → 自定义镜像」中选择
```

### 5.3 镜像要点（见 `server/Dockerfile`）

- 基础镜像 `node:22-alpine`，需手动 `apk add openssl`（Prisma 查询引擎依赖）。
- **构建期用 PG schema 生成客户端**（`npx prisma generate --schema prisma/schema.prisma`）。
- 不裁剪 devDependencies：prisma CLI 与生成好的查询引擎一并保留，
  避免 `npm install --omit=dev` 触发 postinstall 重新生成客户端。
- 非 root 用户运行，内置 `/health` 健康检查（云托管就绪探针会打它）。

---

## 6. 接入小程序

### 6.1 配置合法域名

拿到云托管的访问域名（如 `https://xxx-xxxx.ap-shanghai.app.tcb.qcloud.com`）后，
在**微信公众平台 → 开发 → 开发管理 → 开发设置 → 服务器域名** 中加入：

- `request` 合法域名：上述域名
- `downloadFile` 合法域名：上述域名（商品图走云存储时需要）

### 6.2 小程序端切换 API 地址

```bash
cd user-miniapp
API_HOST=https://xxx-xxxx.ap-shanghai.app.tcb.qcloud.com APP_ENV=prod \
  env -u NODE_OPTIONS npx taro build --type weapp

cd ../merchant-miniapp
API_HOST=https://xxx-xxxx.ap-shanghai.app.tcb.qcloud.com APP_ENV=prod \
  env -u NODE_OPTIONS npx taro build --type weapp
```

- `API_HOST` / `APP_ENV` 由 `config/index.ts` 的 `defineConstants` **构建期注入**，
  业务代码里不再有硬编码域名。
- `APP_ENV=prod` 会让前端区分开发/生产（如域名白名单提示只在 dev 显示）。
- ⚠️ 构建必须带 `env -u NODE_OPTIONS`：Agent 环境注入的 fs shim 会让 webpack 的
  重复 `mkdir dist` 抛 EEXIST 而卡死（见项目跨项目记忆）。

---

## 7. 本地开发并行（不受云端影响）

```bash
cd server
npm run prisma:sqlite     # 生成 sqlite 变体（仅 provider 不同）
npm run prisma:generate   # 生成 SQLite 引擎的客户端
npm run prisma:push:sqlite
npm run dev               # 仍跑在 localhost:3000
```

本地 `.env` 保持：

```
DATABASE_URL="file:./dev.db"
STORAGE_DRIVER="local"
```

> 两个环境的数据相互独立。种子账号一致：管理员 `admin/admin123`，商家 `T001~T003/123456`。

---

## 8. 成本与注意事项

| 项 | 说明 |
|---|---|
| 环境费用 | 国内站新用户可开**体验版**（免费）；标准版按量计费。本项目负载极轻，费用可忽略 |
| 云托管规格 | 高可用 0.5C1G 起；低峰可切低成本模式省资源，但会有冷启动 |
| 数据库 | CloudBase PostgreSQL 按用量计费；**务必开自动续费**，避免到期停服 |
| 冷启动 | 若切到低成本模式，首次请求会有冷启动延时（小程序侧首屏时间变长） |
| 连接数 | 云托管会按规格限制并发，Prisma 连接串已带 `connection_limit=10&pool_timeout=20`，别调太大 |
| 数据备份 | 建议在控制台开启数据库自动备份 |

---

## 9. 上线检查清单

- [ ] `GET /health` 返回 200
- [ ] `GET /api/user/products` 返回商品列表，且 `mainImage` / `images` 可访问
- [ ] `POST /api/user/auth/wechat-login` 能换到 openid（需配 `WECHAT_APPSECRET`）
- [ ] `POST /api/user/upload` 上传后能访问返回的 URL
- [ ] 微信公众平台的 `request` / `downloadFile` 合法域名已加
- [ ] 小程序用 `API_HOST=<线上域名> APP_ENV=prod` 重新打包并真机预览
- [ ] 真实支付需配 `WECHAT_MCH_ID` / `WECHAT_API_KEY`（否则后端降级为模拟支付）
