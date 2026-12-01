import { test, expect } from '@fixtures';
import { buildCustomer } from '@data/customers';
import { PRODUCTS } from '@data/products';
import { getAccount } from '@utils/accounts';

/**
 * problem_user ships with deliberate defects. These tests pin the defective
 * behaviour (rather than skipping) so the report shows it and a fix is noticed.
 */
test.describe(
  'problem_user known defects',
  { tag: ['@guest', '@known-defect', '@negative'] },
  () => {
    test.beforeEach(async ({ loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.loginAs(getAccount('problem'));
      await inventoryPage.expectLoaded();
    });

    test(
      'last name cannot be entered, so checkout is blocked',
      {
        tag: '@regression',
        annotation: {
          type: 'issue',
          description: 'problem_user: last-name input overwrites first name',
        },
      },
      async ({ inventoryPage, cartPage, checkoutInfoPage }) => {
        await inventoryPage.addToCart(PRODUCTS.backpack);
        await inventoryPage.header.openCart();
        await cartPage.checkout();

        const customer = buildCustomer();
        await checkoutInfoPage.submit(customer);

        await checkoutInfoPage.execute({
          sName: 'lastName',
          configs: [{ type: 'value', value: '' }],
        });
        await checkoutInfoPage.expectError('Error: Last Name is required');
        await expect(checkoutInfoPage.page).toHaveURL(/checkout-step-one/);
      },
    );
  },
);
