#!/bin/bash
# ClothesHub 服务管理脚本

PROJECT_DIR="/Users/susu/Desktop/code/Clothes"
LOG_DIR="/tmp"
PID_DIR="/tmp/clotheshub-pids"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

mkdir -p "$PID_DIR"

start() {
  echo -e "${YELLOW}启动 ClothesHub 全部服务...${NC}"

  # 检查 MySQL
  if ! mysql -u root -e "USE clotheshub" &>/dev/null; then
    echo -e "${RED}MySQL 未启动或数据库不存在，请先运行: brew services start mysql${NC}"
    exit 1
  fi

  # 检查 Redis
  if ! redis-cli ping &>/dev/null; then
    echo -e "${RED}Redis 未启动，请先运行: brew services start redis${NC}"
    exit 1
  fi

  # 启动后端
  cd "$PROJECT_DIR/server"
  nohup npx nodemon > "$LOG_DIR/clotheshub-server.log" 2>&1 &
  echo $! > "$PID_DIR/server.pid"
  echo "后端 PID: $!"

  sleep 3

  # 启动前端 - 指定端口避免冲突
  cd "$PROJECT_DIR/admin-web"
  nohup npx vite --host 0.0.0.0 --port 5173 --strictPort > "$LOG_DIR/clotheshub-admin.log" 2>&1 &
  echo $! > "$PID_DIR/admin.pid"
  echo "管理后台 PID: $!"

  cd "$PROJECT_DIR/merchant-miniapp"
  nohup npx vite --host 0.0.0.0 --port 5174 --strictPort > "$LOG_DIR/clotheshub-merchant.log" 2>&1 &
  echo $! > "$PID_DIR/merchant.pid"
  echo "商家端 PID: $!"

  cd "$PROJECT_DIR/user-miniapp"
  nohup npx vite --host 0.0.0.0 --port 5175 --strictPort > "$LOG_DIR/clotheshub-user.log" 2>&1 &
  echo $! > "$PID_DIR/user.pid"
  echo "用户端 PID: $!"

  sleep 3
  echo ""
  echo -e "${GREEN}✅ 服务已启动！${NC}"
  status
}

stop() {
  echo -e "${YELLOW}停止 ClothesHub 全部服务...${NC}"

  # 从 PID 文件停止
  for name in server admin merchant user; do
    pid_file="$PID_DIR/${name}.pid"
    if [ -f "$pid_file" ]; then
      pid=$(cat "$pid_file")
      if kill -0 "$pid" 2>/dev/null; then
        kill "$pid" 2>/dev/null
        # 同时杀掉子进程
        pkill -P "$pid" 2>/dev/null
        echo "停止 ${name} (PID: $pid)"
      fi
      rm -f "$pid_file"
    fi
  done

  # 兜底：杀所有相关进程
  pkill -f "nodemon.*Clothes/server" 2>/dev/null
  pkill -f "vite.*Clothes" 2>/dev/null
  pkill -f "tsx.*server/src" 2>/dev/null

  # 清理端口占用
  sleep 1
  for port in 3000 5173 5174 5175; do
    pid=$(lsof -ti:$port 2>/dev/null)
    if [ -n "$pid" ]; then
      kill -9 $pid 2>/dev/null
      echo "释放端口 $port (PID: $pid)"
    fi
  done

  echo -e "${GREEN}✅ 全部服务已停止${NC}"
}

status() {
  echo ""
  echo "=== 服务状态 ==="

  if curl -s http://localhost:3000/api/admin/auth/login -X POST -H "Content-Type: application/json" -d '{"username":"admin","password":"admin123"}' | python3 -c "import sys,json;d=json.load(sys.stdin);print('✅ 后端 API  http://localhost:3000') if d.get('code')==0 else print('❌ 后端 API')" 2>/dev/null; then
    :
  else
    echo "❌ 后端 API  http://localhost:3000"
  fi

  for port in 5173 5174 5175; do
    if curl -s -o /dev/null http://localhost:$port/ 2>/dev/null; then
      case $port in
        5173) echo "✅ 管理后台  http://localhost:$port" ;;
        5174) echo "✅ 商家端    http://localhost:$port" ;;
        5175) echo "✅ 用户端    http://localhost:$port" ;;
      esac
    else
      case $port in
        5173) echo "❌ 管理后台  http://localhost:$port" ;;
        5174) echo "❌ 商家端    http://localhost:$port" ;;
        5175) echo "❌ 用户端    http://localhost:$port" ;;
      esac
    fi
  done

  echo ""
  echo "=== 测试账号 ==="
  echo "管理后台: admin / admin123"
  echo "商家端:   T001 / 123456"
  echo "用户端:   13812341234 / 123456"
  echo ""
  echo "=== 日志 ==="
  echo "后端:     tail -f /tmp/clotheshub-server.log"
  echo "管理后台: tail -f /tmp/clotheshub-admin.log"
  echo "商家端:   tail -f /tmp/clotheshub-merchant.log"
  echo "用户端:   tail -f /tmp/clotheshub-user.log"
}

logs() {
  local svc=${1:-server}
  case $svc in
    server|api) tail -f "$LOG_DIR/clotheshub-server.log" ;;
    admin) tail -f "$LOG_DIR/clotheshub-admin.log" ;;
    merchant) tail -f "$LOG_DIR/clotheshub-merchant.log" ;;
    user) tail -f "$LOG_DIR/clotheshub-user.log" ;;
    *) echo "未知服务: $svc (可选: server, admin, merchant, user)" ;;
  esac
}

case "${1:-}" in
  start)  start  ;;
  stop)   stop   ;;
  restart) stop; sleep 2; start ;;
  status) status ;;
  logs)   logs "$2" ;;
  *)
    echo "ClothesHub 服务管理"
    echo ""
    echo "用法: $0 {start|stop|restart|status|logs [service]}"
    echo ""
    echo "命令:"
    echo "  start    启动全部服务"
    echo "  stop     停止全部服务（含强制释放端口）"
    echo "  restart  重启全部服务"
    echo "  status   查看服务状态"
    echo "  logs     查看日志 (可选: server, admin, merchant, user)"
    ;;
esac
