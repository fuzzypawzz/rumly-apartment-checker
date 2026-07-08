import { describe, expect, it } from 'vitest';
import { formatLoginWaitMessage } from '../src/cli.js';

describe('formatLoginWaitMessage', () => {
  it('explains that the browser is waiting for manual login', () => {
    expect(formatLoginWaitMessage(true)).toBe(
      'Login screen detected. Waiting for login. Headless mode is enabled, so set browser.headless to false in config.json if you need to log in again.',
    );
  });

  it('uses a shorter message when the browser window is visible', () => {
    expect(formatLoginWaitMessage(false)).toBe(
      'Login screen detected. Waiting for login in the browser window.',
    );
  });
});
