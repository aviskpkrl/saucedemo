import { test } from '@fixtures';
import { buildCustomer, INVALID_CUSTOMERS } from '@data/customers';
import { PRODUCTS } from '@data/products';

const { backpack, fleeceJacket, boltTShirt } = PRODUCTS;

test.describe('Checkout', { tag: '@standard' }, () => {
  test(
    'customer buys products end-to-end and sees the order confirmation',
    {
      tag: ['@smoke', '@e2e'],
    },
    async ({
      inventoryPage,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      const basket = [backpack, fleeceJacket];

      await test.step('Shop', async () => {
        await inventoryPage.goto();
        await inventoryPage.addToCart(...basket);
        await inventoryPage.header.expectCartCount(basket.length);
        await inventoryPage.header.openCart();
        await cartPage.expectLines(basket.map((product) => ({ product, quantity: 1 })));
      });

      await test.step('Enter customer information', async () => {
        await cartPage.checkout();
        await checkoutInfoPage.expectLoaded();
        await checkoutInfoPage.submit(buildCustomer());
      });

      await test.step('Review order totals', async () => {
        await checkoutOverviewPage.expectLoaded();
        await checkoutOverviewPage.expectOrderSummary(basket);
      });

      await test.step('Place order', async () => {
        await checkoutOverviewPage.finish();
        await checkoutCompletePage.expectLoaded();
        await checkoutCompletePage.expectOrderConfirmed();
        await checkoutCompletePage.header.expectCartCount(0);
      });

      await test.step('Return to products with an empty cart', async () => {
        await checkoutCompletePage.backHome();
        await inventoryPage.expectLoaded();
        await inventoryPage.header.expectCartCount(0);
      });
    },
  );

  test(
    'cancelling on the overview returns to products and keeps the cart',
    {
      tag: '@regression',
    },
    async ({ seedCart, cartPage, checkoutInfoPage, checkoutOverviewPage, inventoryPage }) => {
      await seedCart(boltTShirt);
      await cartPage.goto();
      await cartPage.checkout();
      await checkoutInfoPage.submit(buildCustomer());
      await checkoutOverviewPage.expectOrderSummary([boltTShirt]);

      await checkoutOverviewPage.cancel();
      await inventoryPage.expectLoaded();
      await inventoryPage.header.expectCartCount(1);
    },
  );

  test.describe('customer information validation', { tag: '@negative' }, () => {
    test.beforeEach(async ({ seedCart, cartPage, checkoutInfoPage }) => {
      // The cart is seeded directly - these tests are about the form, not adding items.
      await seedCart(backpack);
      await cartPage.goto();
      await cartPage.checkout();
      await checkoutInfoPage.expectLoaded();
    });

    for (const { case: name, customer, error } of INVALID_CUSTOMERS) {
      test(`blocks checkout when ${name}`, { tag: '@regression' }, async ({ checkoutInfoPage }) => {
        await checkoutInfoPage.submit(customer);
        await checkoutInfoPage.expectError(error);
        // Still on step one - the order cannot progress.
        await checkoutInfoPage.expectLoaded();
      });
    }
  });

  test(
    'checkout with an empty cart is not blocked (known product gap)',
    {
      tag: ['@regression', '@negative'],
      annotation: [
        {
          type: 'issue',
          description:
            'DEF-01: an empty cart can be checked out and reaches the overview with a zero total.',
        },
        {
          type: 'issue',
          description: 'DEF-02: zero amounts render as "$0" instead of "$0.00".',
        },
      ],
    },
    async ({ cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
      await cartPage.goto();
      await cartPage.expectEmpty();
      await cartPage.checkout();
      await checkoutInfoPage.submit(buildCustomer());
      // Pins current (defective) behaviour so a product fix shows up as a test change.
      await checkoutOverviewPage.expectLoaded();
      await checkoutOverviewPage.execute(
        { sName: 'itemNames', configs: [{ type: 'count', value: 0 }] },
        { sName: 'total', configs: [{ type: 'text', value: /^Total: \$0(\.00)?$/ }] },
      );
    },
  );
});
