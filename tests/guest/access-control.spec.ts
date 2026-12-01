import { test } from '@fixtures';
import { MESSAGES } from '@data/messages';
import { ROUTES } from '@data/routes';
import { getAccount } from '@utils/accounts';

/** Every authenticated route must bounce an anonymous visitor back to login. */
const PROTECTED_ROUTES = [
  ROUTES.inventory,
  ROUTES.cart,
  ROUTES.checkoutInfo,
  ROUTES.checkoutOverview,
  ROUTES.checkoutComplete,
];

test.describe('Access control', { tag: ['@guest', '@negative'] }, () => {
  for (const route of PROTECTED_ROUTES) {
    test(
      `anonymous visitor cannot open ${route}`,
      { tag: '@regression' },
      async ({ page, loginPage }) => {
        await page.goto(route);
        await loginPage.expectError(MESSAGES.login.notLoggedIn(route));
        await loginPage.execute({ sName: 'loginButton', configs: [{ type: 'visible' }] });
      },
    );
  }

  test(
    'session is gone after logout (back button cannot restore it)',
    { tag: '@smoke' },
    async ({ page, loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.loginAs(getAccount('standard'));
      await inventoryPage.expectLoaded();

      await inventoryPage.header.logout();
      await loginPage.expectLoaded();

      await page.goBack();
      await loginPage.expectError(MESSAGES.login.notLoggedIn(ROUTES.inventory));
    },
  );
});
