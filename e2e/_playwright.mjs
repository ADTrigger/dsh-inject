import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

async function loadFromPath(filePath) {
  if (!filePath || !existsSync(filePath)) return null;
  const mod = await import(pathToFileURL(filePath).href);
  return mod?.chromium ?? null;
}

/**
 * 解析可用的 Playwright chromium 实例，避免硬编码全局安装路径。
 * 优先级：PLAYWRIGHT_CORE_PATH 环境变量 → 本地依赖 → npm 全局目录。
 */
export async function resolveChromium() {
  if (process.env.PLAYWRIGHT_CORE_PATH) {
    const fromEnv = await loadFromPath(process.env.PLAYWRIGHT_CORE_PATH);
    if (fromEnv) return fromEnv;
  }

  for (const pkg of ["playwright-core", "playwright"]) {
    try {
      const mod = await import(pkg);
      if (mod?.chromium) return mod.chromium;
    } catch {
      // 未在本地 node_modules 安装，继续尝试全局目录
    }
  }

  try {
    const globalRoot = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
    const candidates = [
      join(globalRoot, "@playwright", "cli", "node_modules", "playwright-core", "index.mjs"),
      join(globalRoot, "playwright-core", "index.mjs"),
      join(globalRoot, "playwright", "index.mjs")
    ];
    for (const candidate of candidates) {
      const found = await loadFromPath(candidate);
      if (found) return found;
    }
  } catch {
    // 忽略 npm root -g 调用失败
  }

  throw new Error("未找到 playwright-core；请安装 playwright-core 或设置 PLAYWRIGHT_CORE_PATH");
}
