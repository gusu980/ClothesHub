#!/bin/bash
# ============================================
# ClothesHub 一键环境初始化脚本 (macOS/Linux)
# 用法: bash scripts/setup.sh
# ============================================

set -e
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   ClothesHub 一键环境初始化${NC}"
echo -e "${GREEN}========================================${NC}"

# ---- Step 1: 检查 Node.js ----
echo -e "\n${YELLOW}[1/6] 检查 Node.js...${NC}"
if command -v node &> /dev/null; then
    NODE_VER=$(node -v)
    echo -e "  ✅ Node.js $NODE_VER"
else
    echo -e "${RED}  ❌ 未找到 Node.js，请先安装 Node.js 18+${NC}"
    echo "     下载地址: https://nodejs.org/"
    exit 1
fi

# ---- Step 2: 检查 MySQL ----
echo -e "\n${YELLOW}[2/6] 检查 MySQL...${NC}"
if command -v mysql &> /dev/null; then
    MYSQL_VER=$(mysql --version 2>/dev/null | head -1)
    echo -e "  ✅ $MYSQL_VER"
else
    echo -e "${YELLOW}  ⚠️  未找到 MySQL 命令行工具${NC}"
    echo -e "     请确保 MySQL 8+ 服务已运行"
fi

# ---- Step 3: 检查 Redis (可选) ----
echo -e "\n${YELLOW}[3/6] 检查 Redis...${NC}"
if command -v redis-cli &> /dev/null; then
    echo -e "  ✅ Redis CLI 可用"
else
    echo -e "  ⚠️  Redis 未安装 (库存锁功能需要, 可选)"
fi

# ---- Step 4: 安装依赖 ----
echo -e "\n${YELLOW}[4/6] 安装 npm 依赖...${NC}"
npm install --legacy-peer-deps
echo -e "  ✅ 依赖安装完成"

# ---- Step 5: 配置环境变量 ----
echo -e "\n${YELLOW}[5/6] 配置环境变量...${NC}"
if [ -f server/.env ]; then
    echo -e "  ⚠️  server/.env 已存在，跳过"
    echo -e "     如需重新生成，请删除后重试: rm server/.env"
else
    cp .env.example server/.env
    echo -e "  ✅ 已从 .env.example 创建 server/.env"
    echo -e "     ${RED}请编辑 server/.env 填入数据库密码等配置！${NC}"
fi

# ---- Step 6: 数据库初始化 ----
echo -e "\n${YELLOW}[6/6] 初始化数据库...${NC}"
cd server

# 生成 Prisma Client
echo "  生成 Prisma Client..."
npx prisma generate 2>/dev/null || echo "  ⚠️  prisma generate 跳过（可能数据库未启动）"

# 运行数据库迁移
echo "  运行数据库迁移..."
npx prisma migrate dev --name init 2>/dev/null || echo "  ⚠️  迁移跳过（请确认 MySQL 已启动且 .env 配置正确）"

# 导入种子数据
echo "  导入种子数据..."
npx prisma db seed 2>/dev/null || echo "  ⚠️  seed 跳过"

cd ..

# ---- 完成 ----
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}   ✅ 环境初始化完成！${NC}"
echo -e "${GREEN}========================================${NC}"

echo -e "\n📋 ${YELLOW}服务启动命令:${NC}"
echo "  开发模式:    npm run dev"
echo "  后端服务:    npm run dev -w server"
echo "  管理后台:    npm run dev -w admin-web"
echo ""
echo "📦 ${YELLOW}Taro 小程序编译:${NC}"
echo "  商家端构建:  npm run taro:build:merchant"
echo "  用户端构建:  npm run taro:build:user"
echo "  小程序构建:  bash scripts/build-weapp.sh"
echo ""
echo "🔧 ${YELLOW}微信开发者工具:${NC}"
echo "  CLI 打开商家端:  /Applications/wechatwebdevtools.app/Contents/MacOS/cli open --project merchant-miniapp/dist"
echo ""
echo "📝 ${YELLOW}下一步:${NC}"
echo "  1. 编辑 server/.env 填入数据库密码等配置"
echo "  2. 确保 MySQL/Redis 服务已启动"
echo "  3. 运行: npm run dev"
