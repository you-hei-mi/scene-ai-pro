import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

// Scene AI 子应用部署脚本
// 用法: npx tsx scripts/deploy-scenes.ts [scene-id] [source-dir]

const sceneId = process.argv[2];
const sourceDir = process.argv[3];

if (!sceneId || !sourceDir) {
  console.log("用法: npx tsx scripts/deploy-scenes.ts <scene-id> <source-dir>");
  console.log("示例: npx tsx scripts/deploy-scenes.ts rag-viewer ./dist/scenes/rag-viewer");
  process.exit(1);
}

const STORAGE_PATH = process.env.SCENES_STORAGE_PATH ?? "./packages/main-app/public/scenes";
const targetDir = resolve(join(STORAGE_PATH, sceneId));

if (!existsSync(sourceDir)) {
  console.error(`源目录不存在: ${sourceDir}`);
  process.exit(1);
}

function copyRecursive(src: string, dest: string) {
  if (!existsSync(dest)) mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    if (statSync(srcPath).isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

try {
  console.log(`部署场景 "${sceneId}"...`);
  console.log(`  源目录: ${sourceDir}`);
  console.log(`  目标目录: ${targetDir}`);

  if (existsSync(targetDir)) {
    console.log(`  覆盖现有场景...`);
  }

  copyRecursive(resolve(sourceDir), targetDir);
  console.log(`部署完成! 访问 URL: /scenes/${sceneId}/index.es.js`);
} catch (err) {
  console.error("部署失败:", err instanceof Error ? err.message : err);
  process.exit(1);
}
