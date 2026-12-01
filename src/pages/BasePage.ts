import { expect, test } from '@playwright/test';
import { Component, type ElementMap } from '@components/Component';
import { Header } from '@components/Header';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A routable page. Adds navigation and a "loaded" contract on top of Component.
 * Every page exposes the shared header; on the login page it is simply unused.
 */
export abstract class BasePage<L extends ElementMap = ElementMap> extends Component<L> {
  /** Path relative to baseURL, e.g. "/cart.html". */
  abstract readonly path: string;

  readonly header = new Header(this.page);

  async goto(): Promise<void> {
    await test.step(`Open ${this.constructor.name} (${this.path})`, async () => {
      await this.page.goto(this.path);
    });
  }

  /** Asserts the URL and a page-specific landmark, so "loaded" means the same thing everywhere. */
  async expectLoaded(): Promise<void> {
    await test.step(`${this.constructor.name} is displayed`, async () => {
      const pathPattern =
        this.path === '/' ? /\/$/ : new RegExp(`${escapeRegex(this.path)}(\\?.*)?$`);
      await expect(this.page, `${this.constructor.name} URL`).toHaveURL(pathPattern);
      await this.assertLandmark();
    });
  }

  protected abstract assertLandmark(): Promise<void>;
}
