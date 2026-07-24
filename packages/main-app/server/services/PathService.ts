import { prisma } from "../utils/prisma";
import { resolve, join } from "pathe";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";

export class PathService {
  private storagePath: string | null = null;
  private urlPrefix: string | null = null;

  async init(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const pathConfig = await prisma.systemConfig.findUnique({
      where: { key: "scenes.storage.path" },
    });
    const prefixConfig = await prisma.systemConfig.findUnique({
      where: { key: "scenes.storage.urlPrefix" },
    });
    this.storagePath = pathConfig?.value ?? "./packages/main-app/public/scenes";
    this.urlPrefix = prefixConfig?.value ?? "/scenes";
  }

  getScenePhysicalPath(sceneId: string): string {
    if (!this.storagePath) throw new Error("PathService not initialized");
    return join(this.storagePath, sceneId);
  }

  getSceneAccessUrl(sceneId: string, entryFile: string): string {
    return `${this.urlPrefix}/${sceneId}/${entryFile}`;
  }

  validatePath(path: string): boolean {
    if (path.includes("..")) return false;
    const resolved = resolve(path);
    return !!resolved;
  }

  async writeSceneFile(sceneId: string, fileName: string, content: Buffer): Promise<void> {
    const dir = this.getScenePhysicalPath(sceneId);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
    await writeFile(join(dir, fileName), content);
  }

  async deleteScene(sceneId: string): Promise<void> {
    const dir = this.getScenePhysicalPath(sceneId);
    if (existsSync(dir)) {
      await rm(dir, { recursive: true, force: true });
    }
  }
}

export const pathService = new PathService();
