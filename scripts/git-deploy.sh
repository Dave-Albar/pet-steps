#!/usr/bin/env bash
# ============================================================
# [INPUT]: 依赖 bash + git + 本机网络；无需 gh CLI（GitHub 网页建仓即可）
# [OUTPUT]: 一键完成 git init / add / commit / remote add / push 至 GitHub main 分支
# [POS]: scripts 模块的 GitHub 推送入口，供开发者在可联网终端执行；
#        Vercel 自动部署的导入步骤见 outputs/pet-steps-demo/README.md
# [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
# ============================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

REMOTE_DEFAULT="${GIT_REMOTE:-https://github.com/Dave-Albar/pet-steps.git}"

# 1) 初始化仓库（已存在则跳过）
if [ ! -d .git ]; then
  git init -b main
fi

# 2) git 身份（无全局身份时交互询问，写入本仓库配置）
if ! git config --get user.name >/dev/null 2>&1 || ! git config --get user.email >/dev/null 2>&1; then
  printf "首次使用，需要配置 git 身份：\n"
  read -rp "GitHub 用户名 [Dave-Albar]: " GIT_NAME
  GIT_NAME="${GIT_NAME:-Dave-Albar}"
  read -rp "GitHub 邮箱: " GIT_EMAIL
  [ -n "$GIT_NAME" ] && [ -n "$GIT_EMAIL" ]
  git config user.name "$GIT_NAME"
  git config user.email "$GIT_EMAIL"
fi

# 3) 提交（无变更则跳过）
git add -A
if git diff --cached --quiet; then
  echo "没有待提交的变更，跳过 commit"
else
  git commit -m "feat: 步数养宠 MVP + 对外演示站（D1-D13）"
fi

# 4) 远端（没有则交互询问；需先在 github.com/new 建仓）
if ! git remote get-url origin >/dev/null 2>&1; then
  read -rp "远程仓库地址 [${REMOTE_DEFAULT}]: " REMOTE
  REMOTE="${REMOTE:-$REMOTE_DEFAULT}"
  git remote add origin "$REMOTE"
fi

# 5) 推送
git push -u origin main
echo "推送完成：$(git remote get-url origin)"
