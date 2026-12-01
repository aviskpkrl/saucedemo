import { test } from '@fixtures';
import { PRODUCTS } from '@data/products';

const { backpack, bikeLight, onesie, redTShirt } = PRODUCTS;

test.describe('Cart', { tag: '@standard' }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.expectLoaded();
  });

  test(
    'added products appear in the cart with correct count, quantity and price',
    {
      tag: '@smoke',
    },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(backpack, bikeLight, redTShirt);
      await inventoryPage.header.expectCartCount(3);

      await inventoryPage.header.openCart();
      await cartPage.expectLoaded();
      await cartPage.expectLines([
        { product: backpack, quantity: 1 },
        { product: bikeLight, quantity: 1 },
        { product: redTShirt, quantity: 1 },
      ]);
    },
  );

  test(
    'removing products updates the badge and the cart',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(backpack, onesie);
      await inventoryPage.removeFromCart(backpack);
      await inventoryPage.header.expectCartCount(1);

      await inventoryPage.header.openCart();
      await cartPage.expectLines([{ product: onesie, quantity: 1 }]);

      await cartPage.remove(onesie);
      await cartPage.expectEmpty();
      await cartPage.header.expectCartCount(0);
    },
  );

  test(
    'cart persists across navigation',
    { tag: '@regression' },
    async ({ page, inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(bikeLight);
      await inventoryPage.header.openCart();
      await cartPage.continueShopping();
      await inventoryPage.expectLoaded();

      await page.reload();
      await inventoryPage.header.expectCartCount(1);
      await inventoryPage.header.openCart();
      await cartPage.expectLines([{ product: bikeLight, quantity: 1 }]);
    },
  );
});
