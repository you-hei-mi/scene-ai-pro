@echo off
set NUXT_IGNORE_LOCK=1
cd /d E:\MyGit\scene-ai-pro\packages\main-app
pnpm nuxt dev 2>&1 > E:\MyGit\scene-ai-pro\nuxt-output.txt

