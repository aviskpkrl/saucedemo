import { test, type Page } from '@playwright/test';
import type { Product } from '@data/products';
import { ROUTES } from '@data/routes';
import { calculateTotals, formatPrice } from '@utils/price';
import { BasePage } from './BasePage';

/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  title: page.getByTestId('title'),
  itemNames: page.getByTestId('inventory-item-name'),
  itemPrices: page.getByTestId('inventory-item-price'),
  itemQuantities: page.getByTestId('item-quantity'),
  paymentInfo: page.getByTestId('payment-info-value'),
  shippingInfo: page.getByTestId('shipping-info-value'),
  subtotal: page.getByTestId('subtotal-label'),
  tax: page.getByTestId('tax-label'),
  total: page.getByTestId('total-label'),
  finish: page.getByRole('button', { name: 'Finish' }),
  cancel: page.getByRole('button', { name: 'Cancel' }),
});

export class CheckoutOverviewPage extends BasePage<ReturnType<typeof elements>> {
  readonly path = ROUTES.checkoutOverview;

  protected readonly locators = elements(this.page);

  protected async assertLandmark(): Promise<void> {
    await this.el('title').shouldHaveText('Checkout: Overview');
  }

  /** Line items plus totals independently recomputed from test data (8% tax). */
  async expectOrderSummary(products: Product[]): Promise<void> {
    const { itemTotal, tax, total } = calculateTotals(products.map((p) => p.price));
    await test.step(`Order summary: subtotal ${itemTotal}, tax ${tax}, total ${total}`, async () => {
      await this.execute(
        { sName: 'itemNames', configs: [{ type: 'text', value: products.map((p) => p.name) }] },
        {
          sName: 'itemPrices',
          configs: [{ type: 'text', value: products.map((p) => formatPrice(p.price)) }],
        },
        { sName: 'itemQuantities', configs: [{ type: 'text', value: products.map(() => '1') }] },
        { sName: 'paymentInfo', configs: [{ type: 'visible' }] },
        { sName: 'shippingInfo', configs: [{ type: 'visible' }] },
        {
          sName: 'subtotal',
          configs: [{ type: 'text', value: `Item total: ${formatPrice(itemTotal)}` }],
        },
        { sName: 'tax', configs: [{ type: 'text', value: `Tax: ${formatPrice(tax)}` }] },
        { sName: 'total', configs: [{ type: 'text', value: `Total: ${formatPrice(total)}` }] },
      );
    });
  }

  async finish(): Promise<void> {
    await this.execute({ sName: 'finish', configs: [{ type: 'click' }] });
  }

  async cancel(): Promise<void> {
    await this.execute({ sName: 'cancel', configs: [{ type: 'click' }] });
  }
}
