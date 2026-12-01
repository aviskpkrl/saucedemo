import type { Page } from '@playwright/test';
import { MESSAGES } from '@data/messages';
import { ROUTES } from '@data/routes';
import { BasePage } from './BasePage';

/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  title: page.getByTestId('title'),
  header: page.getByTestId('complete-header'),
  text: page.getByTestId('complete-text'),
  ponyImage: page.getByTestId('pony-express'),
  backHome: page.getByRole('button', { name: 'Back Home' }),
});

export class CheckoutCompletePage extends BasePage<ReturnType<typeof elements>> {
  readonly path = ROUTES.checkoutComplete;

  protected readonly locators = elements(this.page);

  protected async assertLandmark(): Promise<void> {
    await this.el('title').shouldHaveText('Checkout: Complete!');
  }

  async expectOrderConfirmed(): Promise<void> {
    await this.execute(
      { sName: 'header', configs: [{ type: 'text', value: MESSAGES.checkout.completeHeader }] },
      { sName: 'text', configs: [{ type: 'text', value: MESSAGES.checkout.completeText }] },
      { sName: 'ponyImage', configs: [{ type: 'visible' }] },
      { sName: 'backHome', configs: [{ type: 'enabled' }] },
    );
  }

  async backHome(): Promise<void> {
    await this.execute({ sName: 'backHome', configs: [{ type: 'click' }] });
  }
}
