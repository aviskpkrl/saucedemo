import type { Locator } from '@playwright/test';

/**
 * Thin, intention-revealing wrappers over Locator actions.
 * All of them rely on Playwright auto-waiting (actionability checks) - no sleeps.
 */
export const actions = {
  type: (locator: Locator, value: string) => locator.fill(value),
  clear: (locator: Locator) => locator.clear(),
  click: (locator: Locator) => locator.click(),
  check: (locator: Locator) => locator.check(),
  select: async (locator: Locator, value: string) => {
    await locator.selectOption(value);
  },
  hover: (locator: Locator) => locator.hover(),
  press: (locator: Locator, key: string) => locator.press(key),
};
