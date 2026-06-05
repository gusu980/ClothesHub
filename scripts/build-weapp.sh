#!/bin/bash
# ClothesHub - 微信小程序编译/预览脚本
# 使用方法: bash scripts/build-weapp.sh [merchant|user|both]

set -e
ACTION=${1:-both}
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
PROJECT_DIR=$(dirname "$SCRIPT_DIR")

# 确保 Taro 缓存目录存在
mkdir -p ~/.taro4.0 "$PROJECT_DIR/.taro-cache"

build_miniapp() {
  local name=$1
  local dir="$PROJECT_DIR/$name"
  echo "========================================="
  echo "  编译: $name"
  echo "========================================="
  cd "$dir"
  npx taro build --type weapp 2>&1
  echo "✅ $name 编译完成 → $dir/dist/"
}

if [ "$ACTION" = "merchant" ] || [ "$ACTION" = "both" ]; then
  build_miniapp "merchant-miniapp"
fi

if [ "$ACTION" = "user" ] || [ "$ACTION" = "both" ]; then
  build_miniapp "user-miniapp"
fi

echo ""
echo "========================================="
echo "  编译完成！下一步："
echo "========================================="
echo "1. 打开微信开发者工具"
echo "2. 导入项目:"
echo "   - 商家端: $PROJECT_DIR/merchant-miniapp/dist/"
echo "   - 用户端: $PROJECT_DIR/user-miniapp/dist/"
echo "3. 填写 AppID（或选择「测试号」）"
echo "4. 点击「预览」生成二维码"
echo "5. 扫码体验 / 上传为体验版"
