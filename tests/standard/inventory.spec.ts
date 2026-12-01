import { test } from '@fixtures';
import { ALL_PRODUCTS, PRODUCTS } from '@data/products';

test.describe('Products / inventory', { tag: '@standard' }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.expectLoaded();
  });

  test(
    'shows the full catalogue with names, prices and add buttons',
    { tag: '@smoke' },
    async ({ inventoryPage }) => {
      await inventoryPage.expectCatalogue(ALL_PRODUCTS);
    },
  );

  test('defaults to Name (A to Z)', { tag: '@regression' }, async ({ inventoryPage }) => {
    await inventoryPage.execute(
      { sName: 'sortSelect', configs: [{ type: 'value', value: 'az' }] },
      { sName: 'itemNames', configs: [{ type: 'validateSorted', order: 'asc' }] },
    );
  });

  const SORTS = [
    { option: 'za', target: 'itemNames', order: 'desc', numeric: false },
    { option: 'lohi', target: 'itemPrices', order: 'asc', numeric: true },
    { option: 'hilo', target: 'itemPrices', order: 'desc', numeric: true },
  ] as const;

  for (const { option, target, order, numeric } of SORTS) {
    test(
      `sort "${option}" orders ${target} ${order}`,
      { tag: '@regression' },
      async ({ inventoryPage }) => {
        await inventoryPage.sortBy(option);
        await inventoryPage.execute({
          sName: target,
          configs: [{ type: 'validateSorted', order, numeric }],
        });
      },
    );
  }

  test(
    'product details page matches the catalogue entry',
    { tag: '@regression' },
    async ({ inventoryPage, productDetailsPage }) => {
      await inventoryPage.openProduct(PRODUCTS.fleeceJacket);
      await productDetailsPage.expectLoaded();
      await productDetailsPage.expectProduct(PRODUCTS.fleeceJacket);

      await productDetailsPage.addToCart();
      await productDetailsPage.header.expectCartCount(1);
    },
  );
});
