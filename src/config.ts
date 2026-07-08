import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export type ReadyConfig = {
  type: 'text' | 'selector';
  value: string;
};

export type ResultConfig = {
  label: string;
  selector?: string;
  pattern: string;
  flags: string;
  group: number;
};

export type BrowserConfig = {
  headless: boolean;
  timeoutMs: number;
};

export type AppConfig = {
  name: string;
  url: string;
  ready: ReadyConfig;
  loginText?: string;
  result: ResultConfig;
  browser: BrowserConfig;
};

export async function loadConfig(path = 'config.json'): Promise<AppConfig> {
  const value = await readFile(resolve(process.cwd(), path), 'utf8');
  return parseConfig(JSON.parse(value));
}

export function parseConfig(value: unknown): AppConfig {
  const object = expectRecord(value, 'config');
  const ready = parseReadyConfig(object.ready);
  const result = parseResultConfig(object.result);
  const browser = parseBrowserConfig(object.browser);
  const url = expectString(object.url, 'config.url');

  if (!isHttpUrl(url)) {
    throw new Error('Expected config.url to be an http(s) URL.');
  }

  return {
    name: expectString(object.name, 'config.name'),
    url,
    ready,
    loginText: readOptionalString(object.loginText, 'config.loginText'),
    result,
    browser,
  };
}

function parseReadyConfig(value: unknown): ReadyConfig {
  const object = expectRecord(value, 'config.ready');
  const type = expectString(object.type, 'config.ready.type');

  if (type !== 'text' && type !== 'selector') {
    throw new Error('Expected config.ready.type to be "text" or "selector".');
  }

  return {
    type,
    value: expectNonEmptyString(object.value, 'config.ready.value'),
  };
}

function parseResultConfig(value: unknown): ResultConfig {
  const object = expectRecord(value, 'config.result');
  return {
    label: readOptionalString(object.label, 'config.result.label') ?? 'result',
    selector: readOptionalString(object.selector, 'config.result.selector'),
    pattern: expectNonEmptyString(object.pattern, 'config.result.pattern'),
    flags: readOptionalString(object.flags, 'config.result.flags') ?? '',
    group: readOptionalNumber(object.group, 'config.result.group') ?? 1,
  };
}

function parseBrowserConfig(value: unknown): BrowserConfig {
  const object = value === undefined ? {} : expectRecord(value, 'config.browser');
  return {
    headless: readOptionalBoolean(object.headless, 'config.browser.headless') ?? false,
    timeoutMs: readOptionalNumber(object.timeoutMs, 'config.browser.timeoutMs') ?? 120_000,
  };
}

function expectRecord(value: unknown, name: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Expected ${name} to be an object.`);
  }

  return value as Record<string, unknown>;
}

function expectString(value: unknown, name: string): string {
  if (typeof value !== 'string') {
    throw new Error(`Expected ${name} to be a string.`);
  }

  return value;
}

function expectNonEmptyString(value: unknown, name: string): string {
  const text = expectString(value, name).trim();
  if (!text) {
    throw new Error(`Expected ${name} to be a non-empty string.`);
  }

  return text;
}

function readOptionalString(value: unknown, name: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  return expectString(value, name);
}

function readOptionalNumber(value: unknown, name: string): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Expected ${name} to be a finite number.`);
  }

  return value;
}

function readOptionalBoolean(value: unknown, name: string): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'boolean') {
    throw new Error(`Expected ${name} to be a boolean.`);
  }

  return value;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
