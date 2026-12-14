#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
  echo "📦 Installing VibeResume dependencies..."
  npm install --no-audit --no-fund
fi

if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp .env.example .env
fi

PORT="${PORT:-3721}"
echo "🚀 Starting VibeResume Studio at http://127.0.0.1:${PORT}"
node server/index.mjs
