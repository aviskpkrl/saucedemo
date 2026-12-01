/**
 * Typed step vocabulary. A spec (or page object) describes a flow as data:
 *
 *   { sName: 'loginButton', configs: [{ type: 'visible' }, { type: 'click' }] }
 *
 * Every config is a member of a discriminated union, so Element.apply() can use an
 * exhaustive switch and the compiler rejects unknown or malformed configs.
 */

type Matcher = string | RegExp;

// ---- Actions ----------------------------------------------------------------
export type ActionConfig =
  | { type: 'type'; value: string }
  | { type: 'clear' }
  | { type: 'click' }
  | { type: 'check' }
  | { type: 'select'; value: string }
  | { type: 'hover' }
  | { type: 'press'; key: string };

// ---- Generic validations ----------------------------------------------------
export type ValidationConfig =
  | { type: 'visible' }
  | { type: 'hidden' }
  | { type: 'enabled' }
  | { type: 'text'; value: Matcher | Matcher[] }
  | { type: 'containText'; value: Matcher | Matcher[] }
  | { type: 'attribute'; name: string; value: Matcher }
  | { type: 'class'; value: Matcher }
  | { type: 'css'; property: string; value: Matcher }
  | { type: 'value'; value: Matcher }
  | { type: 'count'; value: number };

// ---- Custom, domain-specific validations ------------------------------------
export type CustomValidationConfig =
  /** Cart badge: `0` asserts the badge is absent (SauceDemo removes it when empty). */
  | { type: 'validateBadge'; value: number }
  /** Asserts the texts of all matched nodes are sorted. `numeric` parses "$x.yy" prices. */
  | { type: 'validateSorted'; order: 'asc' | 'desc'; numeric?: boolean }
  /** Error banner with exact message, as rendered by SauceDemo forms. */
  | { type: 'validateError'; message: string };

export type StepConfig = ActionConfig | ValidationConfig | CustomValidationConfig;
export type StepType = StepConfig['type'];

/** A named step: `K` is the union of element names registered by a page object. */
export interface Step<K extends string = string> {
  sName: K;
  configs: StepConfig[];
  /** Optional human-readable label shown in the HTML report. */
  description?: string;
}

/** Short label for test.step() titles, e.g. "click" or "text=Products". */
export function describeConfig(config: StepConfig): string {
  const { type, ...rest } = config;
  const detail = Object.values(rest)
    .map((v) => (v instanceof RegExp ? v.toString() : JSON.stringify(v)))
    .join(', ');
  return detail ? `${type}(${detail})` : type;
}
