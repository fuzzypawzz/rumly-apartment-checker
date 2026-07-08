import { describe, expect, it } from 'vitest';
import { parseConfig } from '../src/config.js';

describe('parseConfig', () => {
  it('parses a valid text-ready config', () => {
    const config = parseConfig({
      name: 'Rumly apartments',
      url: 'https://app.rumly.dk/',
      ready: { type: 'text', value: 'Lejligheder' },
      result: {
        label: 'apartments available',
        selector: 'body',
        pattern: '(\\d+)\\s+lejligheder',
        flags: 'i',
        group: 1,
      },
      loginText: 'Log ind hos Rumly',
      browser: { headless: false, timeoutMs: 120000 },
    });

    expect(config.url).toBe('https://app.rumly.dk/');
    expect(config.ready).toEqual({ type: 'text', value: 'Lejligheder' });
    expect(config.loginText).toBe('Log ind hos Rumly');
    expect(config.result.group).toBe(1);
    expect(config.browser.timeoutMs).toBe(120000);
  });

  it('defaults optional browser and result values', () => {
    const config = parseConfig({
      name: 'Example',
      url: 'https://example.com/',
      ready: { type: 'selector', value: '#ready' },
      result: { pattern: 'Available: (\\d+)' },
    });

    expect(config.result.label).toBe('result');
    expect(config.result.selector).toBeUndefined();
    expect(config.result.flags).toBe('');
    expect(config.result.group).toBe(1);
    expect(config.loginText).toBeUndefined();
    expect(config.browser.headless).toBe(false);
    expect(config.browser.timeoutMs).toBe(120000);
  });

  it('rejects an invalid URL', () => {
    expect(() =>
      parseConfig({
        name: 'Bad',
        url: 'not-a-url',
        ready: { type: 'text', value: 'Ready' },
        result: { pattern: '(\\d+)' },
      }),
    ).toThrow('Expected config.url to be an http(s) URL.');
  });

  it('rejects unsupported ready types', () => {
    expect(() =>
      parseConfig({
        name: 'Bad',
        url: 'https://example.com/',
        ready: { type: 'cookie', value: 'session' },
        result: { pattern: '(\\d+)' },
      }),
    ).toThrow('Expected config.ready.type to be "text" or "selector".');
  });
});
