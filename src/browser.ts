import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, type BrowserContext } from 'playwright';
import type { BrowserConfig } from './config.js';

export function runtimeDirPath(): string {
  return join(process.cwd(), '.runtime');
}

export function profileDirPath(): string {
  return join(runtimeDirPath(), 'profile');
}

export async function launchBrowser(
  config: BrowserConfig,
): Promise<BrowserContext> {
  await mkdir(profileDirPath(), { recursive: true });

  return chromium.launchPersistentContext(profileDirPath(), {
    headless: config.headless,
    viewport: { width: 1440, height: 960 },
  });
}
