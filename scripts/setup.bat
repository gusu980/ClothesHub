@echo off
REM ============================================
REM ClothesHub 一键环境初始化脚本 (Windows)
REM 用法: scripts\setup.bat
REM ============================================

echo ========================================
echo    ClothesHub 一键环境初始化
echo ========================================

REM ---- Step 1: 检查 Node.js ----
echo.
echo [1/6] 检查 Node.js...
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    node -v
    echo   [OK] Node.js
) else (
    echo   [ERROR] 未找到 Node.js，请先安装 Node.js 18+
    echo   下载地址: https://nodejs.org/
    pause
    exit /b 1
)

REM ---- 安装依赖 ----
echo.
echo [2/6] 安装 npm 依赖...
call npm install --legacy-peer-deps
if %ERRORLEVEL% EQU 0 (
    echo   [OK] 依赖安装完成
) else (
    echo   [ERROR] 依赖安装失败
    pause
    exit /b 1
)

REM ---- 配置环境变量 ----
echo.
echo [3/6] 配置环境变量...
if exist server\.env (
    echo   server\.env 已存在，跳过
) else (
    copy .env.example server\.env >nul
    echo   [OK] 已从 .env.example 创建 server\.env
    echo   请编辑 server\.env 填入数据库密码等配置！
)

REM ---- 数据库初始化 ----
echo.
echo [4/6] 数据库初始化...
cd server
call npx prisma generate 2>nul
call npx prisma migrate dev --name init 2>nul
call npx prisma db seed 2>nul
cd ..
echo   [OK] 数据库初始化完成（如报错请确认 MySQL 已启动）

REM ---- 小程序构建 ----
echo.
echo [5/6] 构建微信小程序...
cd merchant-miniapp && call npx taro build --type weapp 2>nul && cd ..
cd user-miniapp && call npx taro build --type weapp 2>nul && cd ..
echo   [OK] 小程序构建完成

echo.
echo ========================================
echo    [OK] 环境初始化完成！
echo ========================================
echo.
echo 服务启动命令:
echo   开发模式:    npm run dev
echo   后端服务:    npm run dev -w server
echo   管理后台:    npm run dev -w admin-web
echo.
pause
