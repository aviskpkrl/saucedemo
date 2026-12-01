import { expect, test, type Locator, type Page } from '@playwright/test';
import { ROUTES } from '@data/routes';
import type { Product } from '@data/products';
import { formatPrice } from '@utils/price';
import { BasePage } from './BasePage';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  title: page.getByTestId('title'),
  sortSelect: page.getByTestId('product-sort-container'),
  items: page.getByTestId('inventory-item'),
  itemNames: page.getByTestId('inventory-item-name'),
  itemPrices: page.getByTestId('inventory-item-price'),
});

export class InventoryPage extends BasePage<ReturnType<typeof elements>> {
  readonly path = ROUTES.inventory;

  protected readonly locators = elements(this.page);

  protected async assertLandmark(): Promise<void> {
    await this.el('title').shouldHaveText('Products');
  }

  /** Card for one product, scoped by its visible name (robust to list re-ordering). */
  card(product: Product): Locator {
    return this.locators.items.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(product.name, { exact: true }),
    });
  }

  async addToCart(...products: Product[]): Promise<void> {
    for (const product of products) {
      await test.step(`Add "${product.name}" to cart`, async () => {
        const card = this.card(product);
        await card.getByRole('button', { name: 'Add to cart' }).click();
        // The button toggling to "Remove" is the app's confirmation the item is in the cart.
        await expect(card.getByRole('button', { name: 'Remove' })).toBeVisible();
      });
    }
  }

  async removeFromCart(...products: Product[]): Promise<void> {
    for (const product of products) {
      await test.step(`Remove "${product.name}" from cart`, async () => {
        const card = this.card(product);
        await card.getByRole('button', { name: 'Remove' }).click();
        await expect(card.getByRole('button', { name: 'Add to cart' })).toBeVisible();
      });
    }
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.execute({ sName: 'sortSelect', configs: [{ type: 'select', value: option }] });
  }

  async openProduct(product: Product): Promise<void> {
    await test.step(`Open details of "${product.name}"`, async () => {
      await this.card(product).getByTestId('inventory-item-name').click();
    });
  }

  /** Every catalogue product is rendered exactly once with its name, price and image. */
  async expectCatalogue(products: Product[]): Promise<void> {
    await test.step(`Catalogue shows ${products.length} products`, async () => {
      await this.el('items').shouldHaveCount(products.length);
      for (const product of products) {
        const card = this.card(product);
        await expect(card, `card for ${product.name}`).toHaveCount(1);
        await expect(card.getByTestId('inventory-item-price')).toHaveText(
          formatPrice(product.price),
        );
        await expect(card.getByTestId('inventory-item-desc')).not.toBeEmpty();
        await expect(card.getByRole('img')).toBeVisible();
        await expect(card.getByRole('button', { name: 'Add to cart' })).toBeEnabled();
      }
    });
  }
}
