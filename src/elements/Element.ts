import type { Locator } from '@playwright/test';
import { actions } from './actions';
import { validations } from './validations';
import type { StepConfig } from './steps';

const assertNever = (x: never): never => {
  throw new Error(`Unhandled step config: ${JSON.stringify(x)}`);
};

/**
 * A named Locator. Gives every interaction a stable, readable name (used in
 * step titles and assertion messages) and a single typed entry point: apply().
 */
export class Element {
  constructor(
    readonly name: string,
    readonly locator: Locator,
  ) {}

  // ---- actions ----------------------------------------------------------------
  type = (value: string) => actions.type(this.locator, value);
  clear = () => actions.clear(this.locator);
  click = () => actions.click(this.locator);
  check = () => actions.check(this.locator);
  select = (value: string) => actions.select(this.locator, value);
  hover = () => actions.hover(this.locator);
  press = (key: string) => actions.press(this.locator, key);

  // ---- validations ------------------------------------------------------------
  shouldBeVisible = () => validations.visible(this.locator, this.name);
  shouldBeHidden = () => validations.hidden(this.locator, this.name);
  shouldHaveText = (v: string | RegExp | (string | RegExp)[]) =>
    validations.text(this.locator, this.name, v);
  shouldHaveCount = (n: number) => validations.count(this.locator, this.name, n);
  validateBadge = (n: number) => validations.validateBadge(this.locator, this.name, n);
  validateSorted = (order: 'asc' | 'desc', numeric?: boolean) =>
    validations.validateSorted(this.locator, this.name, order, numeric);
  validateError = (message: string) => validations.validateError(this.locator, this.name, message);

  /** Runs one typed config. The switch is exhaustive: adding a config type without
   *  handling it here is a compile error. */
  async apply(config: StepConfig): Promise<void> {
    const l = this.locator;
    switch (config.type) {
      case 'type':
        return actions.type(l, config.value);
      case 'clear':
        return actions.clear(l);
      case 'click':
        return actions.click(l);
      case 'check':
        return actions.check(l);
      case 'select':
        return actions.select(l, config.value);
      case 'hover':
        return actions.hover(l);
      case 'press':
        return actions.press(l, config.key);
      case 'visible':
        return validations.visible(l, this.name);
      case 'hidden':
        return validations.hidden(l, this.name);
      case 'enabled':
        return validations.enabled(l, this.name);
      case 'text':
        return validations.text(l, this.name, config.value);
      case 'containText':
        return validations.containText(l, this.name, config.value);
      case 'attribute':
        return validations.attribute(l, this.name, config.name, config.value);
      case 'class':
        return validations.class(l, this.name, config.value);
      case 'css':
        return validations.css(l, this.name, config.property, config.value);
      case 'value':
        return validations.value(l, this.name, config.value);
      case 'count':
        return validations.count(l, this.name, config.value);
      case 'validateBadge':
        return validations.validateBadge(l, this.name, config.value);
      case 'validateSorted':
        return validations.validateSorted(l, this.name, config.order, config.numeric);
      case 'validateError':
        return validations.validateError(l, this.name, config.message);
      default:
        return assertNever(config);
    }
  }
}
