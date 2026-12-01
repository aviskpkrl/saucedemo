import { expect, type Locator } from '@playwright/test';
import { parsePrice } from '@utils/price';

type Matcher = string | RegExp;

/**
 * Web-first assertions: each retries until the timeout, so they double as the
 * synchronisation mechanism. The `name` argument is threaded into the assertion
 * message so failures read "[cartBadge] expected ..." in the report.
 */
export const validations = {
  visible: (l: Locator, name: string) => expect(l, `[${name}] should be visible`).toBeVisible(),
  hidden: (l: Locator, name: string) => expect(l, `[${name}] should be hidden`).toBeHidden(),
  enabled: (l: Locator, name: string) => expect(l, `[${name}] should be enabled`).toBeEnabled(),
  text: (l: Locator, name: string, v: Matcher | Matcher[]) =>
    expect(l, `[${name}] text`).toHaveText(v),
  containText: (l: Locator, name: string, v: Matcher | Matcher[]) =>
    expect(l, `[${name}] contains text`).toContainText(v),
  attribute: (l: Locator, name: string, attr: string, v: Matcher) =>
    expect(l, `[${name}] attribute "${attr}"`).toHaveAttribute(attr, v),
  class: (l: Locator, name: string, v: Matcher) => expect(l, `[${name}] class`).toHaveClass(v),
  css: (l: Locator, name: string, prop: string, v: Matcher) =>
    expect(l, `[${name}] css "${prop}"`).toHaveCSS(prop, v),
  value: (l: Locator, name: string, v: Matcher) => expect(l, `[${name}] value`).toHaveValue(v),
  count: (l: Locator, name: string, n: number) => expect(l, `[${name}] count`).toHaveCount(n),

  // ---- custom -----------------------------------------------------------------
  validateBadge: async (l: Locator, name: string, n: number) => {
    if (n === 0) {
      await expect(l, `[${name}] badge should be absent for an empty cart`).toBeHidden();
    } else {
      await expect(l, `[${name}] badge count`).toHaveText(String(n));
    }
  },

  validateSorted: async (l: Locator, name: string, order: 'asc' | 'desc', numeric = false) => {
    // Poll so the check tolerates a re-render right after a sort change.
    await expect
      .poll(
        async () => {
          const texts = await l.allInnerTexts();
          const values = numeric ? texts.map(parsePrice) : texts;
          const sorted = [...values].sort((a, b) => {
            const cmp =
              typeof a === 'number' && typeof b === 'number'
                ? a - b
                : String(a).localeCompare(String(b));
            return order === 'asc' ? cmp : -cmp;
          });
          return { actual: values, isSorted: JSON.stringify(values) === JSON.stringify(sorted) };
        },
        { message: `[${name}] should be sorted ${order}${numeric ? ' (numeric)' : ''}` },
      )
      .toMatchObject({ isSorted: true });
  },

  validateError: async (l: Locator, name: string, message: string) => {
    await expect(l, `[${name}] error banner`).toBeVisible();
    await expect(l, `[${name}] error message`).toHaveText(message);
  },
};
