import { test, type Locator, type Page } from '@playwright/test';
import { Element, describeConfig, type Step } from '@elements';

export type ElementMap = Record<string, Locator>;

/**
 * Base for anything that registers named elements (pages and shared components).
 *
 * A subclass declares its selectors once, in a factory beside the class:
 *
 *   const elements = (page: Page) => ({ loginButton: page.getByRole('button', ...) });
 *   class LoginPage extends BasePage<ReturnType<typeof elements>> {
 *     protected readonly locators = elements(this.page);
 *   }
 *
 * `L` carries the element names into `el()` and `execute()`, so
 * `execute({ sName: 'typo' })` is a compile error - without a hand-written union.
 */
export abstract class Component<L extends ElementMap = ElementMap> {
  protected abstract readonly locators: L;

  constructor(readonly page: Page) {}

  /** Resolve a registered element by name. */
  el(name: ElementName<L>): Element {
    return new Element(`${this.constructor.name}.${name}`, this.locators[name]);
  }

  /**
   * Runs steps in order. Each step is wrapped in test.step() so the HTML report and
   * trace viewer show a readable, collapsible timeline of the business flow.
   */
  async execute(...steps: Step<ElementName<L>>[]): Promise<void> {
    for (const step of steps) {
      const element = this.el(step.sName);
      const title =
        step.description ?? `${element.name} → ${step.configs.map(describeConfig).join(' → ')}`;
      await test.step(title, async () => {
        for (const config of step.configs) await element.apply(config);
      });
    }
  }
}

export type ElementName<L extends ElementMap> = Extract<keyof L, string>;
