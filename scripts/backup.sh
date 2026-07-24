#!/bin/bash
# Scene AI 备份脚本
# 用法: bash scripts/backup.sh [backup_dir]

set -euo pipefail
BACKUP_DIR="${1:-./backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_PATH="${BACKUP_DIR}/scene-ai-backup-${TIMESTAMP}"
mkdir -p "${BACKUP_PATH}"

echo "=== Scene AI Backup ${TIMESTAMP} ==="

# 1. 数据库备份
echo "[1/4] Backing up database..."
if command -v pg_dump &> /dev/null; then
  pg_dump -h localhost -p 5433 -U scene_ai scene_ai > "${BACKUP_PATH}/database.sql" 2>/dev/null || {
    echo "  PostgreSQL dump failed, trying SQLite backup..."
    cp ./packages/main-app/dev.db "${BACKUP_PATH}/dev.db" 2>/dev/null || echo "  No database found"
  }
elif [ -f "./packages/main-app/dev.db" ]; then
  cp ./packages/main-app/dev.db "${BACKUP_PATH}/dev.db"
  echo "  SQLite database backed up"
else
  echo "  No database found"
fi

# 2. 向量库备份
echo "[2/4] Backing up vector store..."
if [ -d "./vector_store" ]; then
  cp -r ./vector_store "${BACKUP_PATH}/vector_store"
  echo "  Vector store backed up"
else
  echo "  No vector store found"
fi

# 3. 上传文件备份
echo "[3/4] Backing up uploaded files..."
if [ -d "./uploads" ]; then
  cp -r ./uploads "${BACKUP_PATH}/uploads"
  echo "  Uploads backed up"
else
  echo "  No uploads found"
fi

# 4. 场景资源备份
echo "[4/4] Backing up scene resources..."
if [ -d "./packages/main-app/public/scenes" ]; then
  cp -r ./packages/main-app/public/scenes "${BACKUP_PATH}/scenes"
  echo "  Scene resources backed up"
else
  echo "  No scene resources found"
fi

# 清理30天前的备份
echo "=== Cleaning old backups (30+ days)... ==="
find "${BACKUP_DIR}" -maxdepth 1 -type d -name "scene-ai-backup-*" -mtime +30 -exec rm -rf {} \; 2>/dev/null || true

echo "=== Backup complete: ${BACKUP_PATH} ==="
