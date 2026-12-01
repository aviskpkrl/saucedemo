import type { Page } from '@playwright/test';
import type { Customer } from '@data/customers';
import { ROUTES } from '@data/routes';
import { BasePage } from './BasePage';

/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  title: page.getByTestId('title'),
  firstName: page.getByTestId('firstName'),
  lastName: page.getByTestId('lastName'),
  postalCode: page.getByTestId('postalCode'),
  continue: page.getByRole('button', { name: 'Continue' }),
  cancel: page.getByRole('button', { name: 'Cancel' }),
  error: page.getByTestId('error'),
});

export class CheckoutInfoPage extends BasePage<ReturnType<typeof elements>> {
  readonly path = ROUTES.checkoutInfo;

  protected readonly locators = elements(this.page);

  protected async assertLandmark(): Promise<void> {
    await this.el('title').shouldHaveText('Checkout: Your Information');
  }

  /** Empty strings are skipped (not typed), so the same method drives negative cases. */
  async fillCustomer(customer: Customer): Promise<void> {
    const fields = ['firstName', 'lastName', 'postalCode'] as const;
    for (const field of fields) {
      if (customer[field]) {
        await this.execute({ sName: field, configs: [{ type: 'type', value: customer[field] }] });
      }
    }
  }

  async submit(customer: Customer): Promise<void> {
    await this.fillCustomer(customer);
    await this.execute({ sName: 'continue', configs: [{ type: 'click' }] });
  }

  async expectError(message: string): Promise<void> {
    await this.execute({ sName: 'error', configs: [{ type: 'validateError', message }] });
  }
}
