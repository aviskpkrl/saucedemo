import { test } from '@fixtures';
import { MESSAGES } from '@data/messages';
import { getAccount } from '@utils/accounts';

test.describe('Login', { tag: '@guest' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.expectLoaded();
  });

  test(
    'standard user logs in and lands on the products page',
    { tag: '@smoke' },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.loginAs(getAccount('standard'));
      await inventoryPage.expectLoaded();
      await inventoryPage.header.expectCartCount(0);
    },
  );

  test(
    'slow user still logs in without hard waits',
    { tag: '@regression' },
    async ({ loginPage, inventoryPage }) => {
      // performance_glitch_user delays login by several seconds; web-first assertions absorb it.
      await loginPage.loginAs(getAccount('performance'));
      await inventoryPage.expectLoaded();
    },
  );

  test(
    'locked-out user is refused with a clear message',
    { tag: ['@smoke', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.loginAs(getAccount('locked'));
      await loginPage.expectError(MESSAGES.login.lockedOut);
      await loginPage.expectLoaded();
    },
  );

  test(
    'wrong password is rejected',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      const { username } = getAccount('standard');
      await loginPage.login(username, 'definitely-not-the-password');
      await loginPage.expectError(MESSAGES.login.invalidCredentials);
    },
  );

  test(
    'unknown username is rejected',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await loginPage.login('no_such_user', getAccount('standard').password);
      await loginPage.expectError(MESSAGES.login.invalidCredentials);
    },
  );

  test(
    'required-field validation',
    { tag: ['@regression', '@negative'] },
    async ({ loginPage }) => {
      await test.step('both fields empty → username required', async () => {
        await loginPage.execute({ sName: 'loginButton', configs: [{ type: 'click' }] });
        await loginPage.expectError(MESSAGES.login.usernameRequired);
      });

      await test.step('username only → password required', async () => {
        await loginPage.execute(
          {
            sName: 'username',
            configs: [{ type: 'type', value: getAccount('standard').username }],
          },
          { sName: 'loginButton', configs: [{ type: 'click' }] },
        );
        await loginPage.expectError(MESSAGES.login.passwordRequired);
      });
    },
  );

  test('password field masks input', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.execute({
      sName: 'password',
      configs: [{ type: 'attribute', name: 'type', value: 'password' }],
    });
  });
});
