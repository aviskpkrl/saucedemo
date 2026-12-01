import type { Page } from '@playwright/test';
import { ROUTES } from '@data/routes';
import type { Account } from '@utils/accounts';
import { BasePage } from './BasePage';

/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  username: page.getByTestId('username'),
  password: page.getByTestId('password'),
  loginButton: page.getByRole('button', { name: 'Login' }),
  error: page.getByTestId('error'),
});

export class LoginPage extends BasePage<ReturnType<typeof elements>> {
  readonly path = ROUTES.login;

  protected readonly locators = elements(this.page);

  protected async assertLandmark(): Promise<void> {
    await this.el('loginButton').shouldBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.execute(
      { sName: 'username', configs: [{ type: 'type', value: username }] },
      { sName: 'password', configs: [{ type: 'type', value: password }] },
      { sName: 'loginButton', configs: [{ type: 'click' }] },
    );
  }

  async loginAs(account: Pick<Account, 'username' | 'password'>): Promise<void> {
    await this.login(account.username, account.password);
  }

  async expectError(message: string): Promise<void> {
    await this.execute({ sName: 'error', configs: [{ type: 'validateError', message }] });
  }
}
