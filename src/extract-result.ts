import type { ResultConfig } from './config.js';

export type ExtractResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

export function extractResultFromText(
  text: string,
  config: ResultConfig,
): ExtractResult {
  const normalizedText = normalizeText(text);
  const regex = new RegExp(config.pattern, config.flags);
  const match = normalizedText.match(regex);

  if (!match) {
    return {
      ok: false,
      error: `Could not find ${config.label} using pattern /${config.pattern}/${config.flags}.`,
    };
  }

  const value = match[config.group]?.trim();
  if (!value) {
    return {
      ok: false,
      error: `Pattern matched, but capture group ${config.group} was empty.`,
    };
  }

  return { ok: true, value };
}

export function formatResult(label: string, value: string): string {
  return `Rumly ${label}: ${value}`;
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}
