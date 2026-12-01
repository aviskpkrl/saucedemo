import { test as base, expect } from '@playwright/test';
import {
  CartPage,
  CheckoutCompletePage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  InventoryPage,
  LoginPage,
  ProductDetailsPage,
} from '@pages';
import type { Product } from '@data/products';
import { getAccount, type Account } from '@utils/accounts';
import { env } from '@utils/env';
import type { TestOptions } from './options';

interface Fixtures {
  account: Account;
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  /**
   * Pre-loads the cart before the first navigation by writing SauceDemo's
   * localStorage key. Lets checkout tests skip the UI "add to cart" steps they are
   * not testing - faster and fewer points of failure.
   */
  seedCart: (...products: Product[]) => Promise<void>;
  /** Auto fixture: skips @destructive tests when TEST_ENV=production. */
  destructiveGuard: undefined;
}

export const test = base.extend<TestOptions & Fixtures>({
  role: ['standard', { option: true }],

  account: async ({ role }, use) => use(getAccount(role)),

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productDetailsPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  seedCart: async ({ page }, use) => {
    await use(async (...products) => {
      const ids = JSON.stringify(products.map((p) => p.id));
      await page.addInitScript((value) => {
        window.localStorage.setItem('cart-contents', value);
      }, ids);
    });
  },

  destructiveGuard: [
    // Playwright requires the destructuring pattern even when no fixtures are used.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, testInfo) => {
      testInfo.skip(
        env.testEnv === 'production' && testInfo.tags.includes('@destructive'),
        '@destructive tests never run against production',
      );
      await use(undefined);
    },
    { auto: true },
  ],
});

export { expect };
