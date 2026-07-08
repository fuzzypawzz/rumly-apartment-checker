import { pathToFileURL } from 'node:url';
import { loadConfig } from './config.js';
import { launchBrowser } from './browser.js';
import {
  extractConfiguredResult,
  openConfiguredSite,
  waitForReady,
  writeArtifacts,
} from './site.js';
import { formatResult } from './extract-result.js';

export function usageText(): string {
  return ['Usage:', '  npm run count', '  npm run inspect'].join('\n');
}

export function formatLoginWaitMessage(headless: boolean): string {
  if (headless) {
    return 'Login screen detected. Waiting for login. Headless mode is enabled, so set browser.headless to false in config.json if you need to log in again.';
  }

  return 'Login screen detected. Waiting for login in the browser window.';
}

async function count(): Promise<number> {
  const config = await loadConfig();
  const context = await launchBrowser(config.browser);
  const page = context.pages()[0] ?? (await context.newPage());

  try {
    await openConfiguredSite(page, config);
    await waitForReady(page, config.ready, config.browser.timeoutMs, {
      loginText: config.loginText,
      onLoginDetected: () => console.log(formatLoginWaitMessage(config.browser.headless)),
    });

    const result = await extractConfiguredResult(page, config.result);
    if (!result.ok) {
      const artifacts = await writeArtifacts(page, 'result-not-found');
      console.error(result.error);
      console.error(`Saved diagnostics: ${artifacts.htmlPath}`);
      return 1;
    }

    console.log(formatResult(config.result.label, result.value));
    return 0;
  } catch (error) {
    const artifacts = await writeArtifacts(page, 'count-error');
    console.error('Count flow failed:', error);
    console.error(`Saved diagnostics: ${artifacts.htmlPath}`);
    return 1;
  } finally {
    await context.close();
  }
}

async function inspect(): Promise<number> {
  const config = await loadConfig();
  const context = await launchBrowser(config.browser);
  const page = context.pages()[0] ?? (await context.newPage());

  try {
    await openConfiguredSite(page, config);
    await waitForReady(page, config.ready, config.browser.timeoutMs, {
      loginText: config.loginText,
      onLoginDetected: () => console.log(formatLoginWaitMessage(config.browser.headless)),
    });
    const artifacts = await writeArtifacts(page, 'inspect');
    console.log(`Saved HTML: ${artifacts.htmlPath}`);
    console.log(`Saved screenshot: ${artifacts.screenshotPath}`);
    return 0;
  } catch (error) {
    const artifacts = await writeArtifacts(page, 'inspect-error');
    console.error('Inspect flow failed:', error);
    console.error(`Saved diagnostics: ${artifacts.htmlPath}`);
    return 1;
  } finally {
    await context.close();
  }
}

async function main(): Promise<void> {
  const command = process.argv[2];

  if (command === 'count') {
    process.exitCode = await count();
    return;
  }

  if (command === 'inspect') {
    process.exitCode = await inspect();
    return;
  }

  console.error(usageText());
  process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  void main();
}
