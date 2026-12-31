#!/bin/bash
# 새로 받은 저장소를 pnpm dev가 되는 상태로 만듭니다. 다시 실행해도 됩니다.
# 이미 있는 Node와 pnpm은 바꾸지 않습니다. macOS의 bash 3.2에서도 돕니다.
set -euo pipefail
cd "$(dirname "$0")/.."

stop() {
  echo "✗ $*" >&2
  exit 1
}

command -v node > /dev/null || stop "Node가 없습니다. Node 26을 설치하고 다시 실행하세요. (macOS: brew install node@26)"
node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 18) ? 0 : 1)' ||
  stop "Node $(node --version)은 낮습니다. Node 26을 설치하고 다시 실행하세요."

if ! command -v pnpm > /dev/null; then
  wanted=$(node -p 'require("./package.json").packageManager')
  echo "• $wanted을 설치합니다."
  npm install --global "$wanted" || stop "pnpm을 설치하지 못했습니다. https://pnpm.io/installation 을 보세요."
fi

pnpm install --frozen-lockfile
node scripts/doctor-cli.ts
echo
echo "다음 명령으로 시작합니다: pnpm dev"
