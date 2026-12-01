import type { Page } from '@playwright/test';
import { Component } from './Component';

/** Primary header + burger menu, shared by every authenticated page. */
/** Element registry: every selector for this screen lives here. */
const elements = (page: Page) => ({
  title: page.getByTestId('title'),
  cartLink: page.getByTestId('shopping-cart-link'),
  cartBadge: page.getByTestId('shopping-cart-badge'),
  menuButton: page.getByRole('button', { name: 'Open Menu' }),
  // Sidebar entries are <a> without href (no link role), so data-test is the stable hook.
  logoutLink: page.getByTestId('logout-sidebar-link'),
  resetAppStateLink: page.getByTestId('reset-sidebar-link'),
});

export class Header extends Component<ReturnType<typeof elements>> {
  protected readonly locators = elements(this.page);

  async expectCartCount(count: number): Promise<void> {
    await this.execute({ sName: 'cartBadge', configs: [{ type: 'validateBadge', value: count }] });
  }

  async openCart(): Promise<void> {
    await this.execute({ sName: 'cartLink', configs: [{ type: 'click' }] });
  }

  async logout(): Promise<void> {
    await this.execute(
      { sName: 'menuButton', configs: [{ type: 'click' }] },
      { sName: 'logoutLink', configs: [{ type: 'visible' }, { type: 'click' }] },
    );
  }
}
