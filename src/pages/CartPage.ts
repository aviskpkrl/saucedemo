import { expect, test, type Page } from '@playwright/test';
import type { Product } from '@data/products';
import { ROUTES } from '@data/routes';
import { formatPrice } from '@utils/price';
import { BasePage } from './BasePage';

export interface ExpectedLine {
  product: Product;
  quantity: number;
}

/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  title: page.getByTestId('title'),
  items: page.getByTestId('inventory-item'),
  itemNames: page.getByTestId('inventory-item-name'),
  checkout: page.getByRole('button', { name: 'Checkout' }),
  continueShopping: page.getByRole('button', { name: 'Continue Shopping' }),
});

export class CartPage extends BasePage<ReturnType<typeof elements>> {
  readonly path = ROUTES.cart;

  protected readonly locators = elements(this.page);

  protected async assertLandmark(): Promise<void> {
    await this.el('title').shouldHaveText('Your Cart');
  }

  /**
   * Asserts the cart contains exactly these lines - names (in order), quantity
   * and unit price per line - so a missing, extra or mis-priced item all fail.
   */
  async expectLines(lines: ExpectedLine[]): Promise<void> {
    await test.step(`Cart contains ${lines.length} line(s)`, async () => {
      await this.execute({
        sName: 'itemNames',
        configs: [{ type: 'text', value: lines.map((l) => l.product.name) }],
      });
      for (const { product, quantity } of lines) {
        const row = this.locators.items.filter({ hasText: product.name });
        await expect(row.getByTestId('item-quantity'), `${product.name} quantity`).toHaveText(
          String(quantity),
        );
        await expect(row.getByTestId('inventory-item-price'), `${product.name} price`).toHaveText(
          formatPrice(product.price),
        );
      }
    });
  }

  async expectEmpty(): Promise<void> {
    await this.el('items').shouldHaveCount(0);
  }

  async remove(product: Product): Promise<void> {
    await test.step(`Remove "${product.name}" from the cart page`, async () => {
      await this.locators.items
        .filter({ hasText: product.name })
        .getByRole('button', { name: 'Remove' })
        .click();
    });
  }

  async checkout(): Promise<void> {
    await this.execute({ sName: 'checkout', configs: [{ type: 'click' }] });
  }

  async continueShopping(): Promise<void> {
    await this.execute({ sName: 'continueShopping', configs: [{ type: 'click' }] });
  }
}
