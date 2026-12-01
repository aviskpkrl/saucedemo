import type { Page } from '@playwright/test';
import type { Product } from '@data/products';
import { ROUTES } from '@data/routes';
import { formatPrice } from '@utils/price';
import { BasePage } from './BasePage';

/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  name: page.getByTestId('inventory-item-name'),
  price: page.getByTestId('inventory-item-price'),
  addToCart: page.getByRole('button', { name: 'Add to cart' }),
  remove: page.getByRole('button', { name: 'Remove' }),
  backToProducts: page.getByTestId('back-to-products'),
});

export class ProductDetailsPage extends BasePage<ReturnType<typeof elements>> {
  readonly path = ROUTES.productDetails;

  protected readonly locators = elements(this.page);

  protected async assertLandmark(): Promise<void> {
    await this.el('backToProducts').shouldBeVisible();
  }

  async expectProduct(product: Product): Promise<void> {
    await this.execute(
      { sName: 'name', configs: [{ type: 'text', value: product.name }] },
      { sName: 'price', configs: [{ type: 'text', value: formatPrice(product.price) }] },
    );
  }

  async addToCart(): Promise<void> {
    await this.execute(
      { sName: 'addToCart', configs: [{ type: 'click' }] },
      { sName: 'remove', configs: [{ type: 'visible' }] },
    );
  }
}
