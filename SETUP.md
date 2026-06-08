# 🚀 ClothesHub 一键初始化指南

## 换机器/新环境部署只需 3 步：

### 第 1 步：克隆代码
```bash
git clone https://github.com/gusu980/ClothesHub.git
cd ClothesHub
```

### 第 2 步：一键初始化
```bash
# macOS / Linux
bash scripts/setup.sh

# Windows
scripts\setup.bat
```

这个脚本会自动：
- 检查 Node.js / MySQL / Redis 版本
- 安装所有 npm 依赖
- 生成 server/.env 配置文件
- 初始化数据库（迁移 + 种子数据）
- 编译微信小程序代码

### 第 3 步：编辑配置并启动
```bash
# 编辑数据库密码等配置
vim server/.env

# 启动开发服务（后端 + 管理后台同时启动）
npm run dev
```

---

## 环境要求

| 软件 | 版本 | 必装 |
|------|------|------|
| Node.js | 18+ | ✅ 必装 |
| MySQL | 8.0+ | ✅ 必装 |
| Redis | 7.0+ | ⚠️ 可选（库存锁需要）|
| 微信开发者工具 | 最新版 | ⚠️ 可选（小程序预览需要）|

---

## 常用命令

```bash
npm run dev                  # 同时启动后端 + 管理后台
npm run dev:server           # 仅启动后端 (端口 3000)
npm run dev:admin            # 仅启动管理后台 (端口 5173)
npm run dev:merchant         # 仅启动商家端 (端口 5174)
npm run dev:user             # 仅启动用户端 (端口 5175)

npm run taro:build           # 编译两个小程序
npm run taro:build:merchant  # 仅编译商家端小程序
npm run taro:build:user      # 仅编译用户端小程序

npm run db:migrate           # 数据库迁移
npm run db:seed              # 导入种子数据
npm run db:studio            # 打开 Prisma Studio 管理面板
```

## 服务端口

| 服务 | 端口 |
|------|------|
| 后端 API | 3000 |
| 管理后台 Web | 5173 |
| 商家端 Web | 5174 |
| 用户端 Web | 5175 |

## 微信小程序

### 上传体验版
```bash
# 确保微信开发者工具已开启服务端口
# 设置 → 安全设置 → 服务端口 → 开启

# 编译小程序
npm run taro:build:merchant

# 上传体验版
/Applications/wechatwebdevtools.app/Contents/MacOS/cli upload \
  --project merchant-miniapp/dist \
  -v "1.0.0" \
  -d "版本描述"
```

### 在开发者工具中预览
```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli open \
  --project merchant-miniapp/dist
```

---

## 项目结构

```
ClothesHub/
├── admin-web/          # 平台管理后台 (Ant Design 5 + React 18)
├── merchant-miniapp/   # 商家端小程序 (Taro 4 + React)
├── user-miniapp/       # 用户端小程序 (Taro 4 + React)
├── server/             # 后端 API (Koa2 + TypeScript + Prisma)
├── shared/             # 共享类型定义
├── scripts/            # 构建与初始化脚本
│   ├── setup.sh        # 一键初始化 (macOS/Linux)
│   ├── setup.bat       # 一键初始化 (Windows)
│   └── build-weapp.sh  # 小程序批量构建
├── docs/               # 项目文档
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   └── PROJECT_PLAN.md
├── .env.example        # 环境变量模板
└── package.json        # Monorepo 根配置
```
