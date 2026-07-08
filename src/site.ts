import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';
import type { AppConfig, ReadyConfig, ResultConfig } from './config.js';
import { extractResultFromText, type ExtractResult } from './extract-result.js';

export async function openConfiguredSite(
  page: Page,
  config: AppConfig,
): Promise<void> {
  await page.goto(config.url, { waitUntil: 'domcontentloaded' });
}

export async function waitForReady(
  page: Page,
  ready: ReadyConfig,
  timeoutMs: number,
  options: {
    loginText?: string;
    onLoginDetected?: () => void;
  } = {},
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let loginReported = false;

  while (Date.now() < deadline) {
    if (await isReady(page, ready)) {
      return;
    }

    if (
      options.loginText &&
      !loginReported &&
      containsText(await pageBodyText(page), options.loginText)
    ) {
      loginReported = true;
      options.onLoginDetected?.();
    }

    await page.waitForTimeout(1_000);
  }

  throw new Error(`Timed out waiting for ${ready.type} readiness: ${ready.value}`);
}

export async function extractConfiguredResult(
  page: Page,
  result: ResultConfig,
): Promise<ExtractResult> {
  const text = result.selector
    ? await page.locator(result.selector).first().innerText()
    : await page.locator('body').innerText();

  return extractResultFromText(text, result);
}

export async function writeArtifacts(
  page: Page,
  reason: string,
): Promise<{ htmlPath: string; screenshotPath: string }> {
  const artifactsDir = join(process.cwd(), 'artifacts');
  await mkdir(artifactsDir, { recursive: true });

  const stamp = new Date().toISOString().replaceAll(':', '-');
  const screenshotPath = join(artifactsDir, `${stamp}-${reason}.png`);
  const htmlPath = join(artifactsDir, `${stamp}-${reason}.html`);

  await page.screenshot({ path: screenshotPath, fullPage: true });
  await writeFile(htmlPath, await page.content(), 'utf8');

  return { htmlPath, screenshotPath };
}

async function isReady(page: Page, ready: ReadyConfig): Promise<boolean> {
  if (ready.type === 'selector') {
    return (await page.locator(ready.value).count()) > 0;
  }

  return containsText(await pageBodyText(page), ready.value);
}

async function pageBodyText(page: Page): Promise<string> {
  return page.locator('body').innerText({ timeout: 1_000 }).catch(() => '');
}

function containsText(text: string, expected: string): boolean {
  return text.toLowerCase().includes(expected.toLowerCase());
}
