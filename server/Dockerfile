# ============================================================
#  ClothesHub 后端 —— CloudBase 云托管（容器型）镜像
#
#  构建（arm64 / x64 通用，CloudBase 云托管为 arm64）：
#    docker build -t clotheshub-server:latest ./server
#
#  关键点：
#  1) Prisma 客户端是**按 datasource provider 编译查询引擎**的，
#     云端必须用 PostgreSQL 版 schema 生成（prisma/schema.prisma），
#     不能用本地开发用的 schema.sqlite.prisma。
#  2) alpine 版需手动装 openssl，Prisma 查询引擎依赖它。
#  3) 不裁剪 devDependencies：prisma CLI 与生成好的查询引擎一并保留，
#     避免 npm 装 prod 依赖时触发 postinstall 重新生成客户端。
# ============================================================

# ---------- 基础镜像 ----------
FROM node:22-alpine AS base
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app

# ---------- 安装依赖 ----------
# 注意：这里**不能**设 NODE_ENV=production —— npm 7+ 在 NODE_ENV=production 下
# 会隐式跳过 devDependencies，而 prisma CLI 与 typescript 都在 devDependencies 里，
# 会导致构建期「找不到 prisma 命令」。dev 依赖只装在构建阶段，运行时整体拷贝。
FROM base AS deps
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund --include=dev

# ---------- 构建 ----------
FROM deps AS build
WORKDIR /app
COPY tsconfig.json ./
COPY prisma ./prisma
# 用 PostgreSQL schema 生成客户端（云端唯一真相源）
# ⚠️ Prisma 客户端按 provider 编译查询引擎，不能用本地开发用的 schema.sqlite.prisma
RUN npx prisma generate --schema prisma/schema.prisma
COPY src ./src
RUN npm run build

# ---------- 运行时 ----------
FROM base AS runtime
WORKDIR /app
ENV NODE_ENV=production

# 从构建阶段整体拷贝 node_modules（含已按 PG 生成的 Prisma 引擎）
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/package.json ./

# 本地磁盘模式的落地目录（云端用云存储时此目录不用，但保留以兼容）
RUN mkdir -p /app/uploads && chown -R node:node /app

USER node

# CloudBase 云托管会注入 PORT 环境变量；本地容器调试可覆盖
ENV PORT=80
EXPOSE 80

# 健康检查（云托管就绪探针会打 /health）
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+(process.env.PORT||80)+'/health',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

CMD ["node", "dist/index.js"]
