import { describe, expect, it } from 'vitest';
import { extractResultFromText, formatResult } from '../src/extract-result.js';
import type { ResultConfig } from '../src/config.js';

describe('extractResultFromText', () => {
  it('returns the configured capture group', () => {
    const config: ResultConfig = {
      label: 'apartments available',
      pattern: '(\\d+)\\s+lejligheder',
      flags: 'i',
      group: 1,
    };

    const result = extractResultFromText('Der er 14 lejligheder klar.', config);

    expect(result).toEqual({ ok: true, value: '14' });
  });

  it('extracts the count from the Rumly dashboard wording', () => {
    const config: ResultConfig = {
      label: 'interested owners',
      pattern: '(\\d+)\\s+boligejere der har vist interesse i din bolig',
      flags: 'i',
      group: 1,
    };

    const result = extractResultFromText(
      'Der er 6 boligejere der har vist interesse i din bolig',
      config,
    );

    expect(result).toEqual({ ok: true, value: '6' });
  });

  it('normalizes whitespace before matching', () => {
    const config: ResultConfig = {
      label: 'apartments available',
      pattern: 'Available apartments:\\s*(\\d+)',
      flags: '',
      group: 1,
    };

    const result = extractResultFromText('Available\n\n apartments:    3', config);

    expect(result).toEqual({ ok: true, value: '3' });
  });

  it('returns a clear error when the pattern is not found', () => {
    const config: ResultConfig = {
      label: 'apartments available',
      pattern: '(\\d+)\\s+lejligheder',
      flags: 'i',
      group: 1,
    };

    const result = extractResultFromText('Ingen boliger fundet.', config);

    expect(result).toEqual({
      ok: false,
      error: 'Could not find apartments available using pattern /(\\d+)\\s+lejligheder/i.',
    });
  });

  it('returns a clear error when the capture group is missing', () => {
    const config: ResultConfig = {
      label: 'result',
      pattern: 'Available',
      flags: '',
      group: 1,
    };

    const result = extractResultFromText('Available', config);

    expect(result).toEqual({
      ok: false,
      error: 'Pattern matched, but capture group 1 was empty.',
    });
  });
});

describe('formatResult', () => {
  it('formats successful terminal output', () => {
    expect(formatResult('apartments available', '14')).toBe(
      'Rumly apartments available: 14',
    );
  });
});
