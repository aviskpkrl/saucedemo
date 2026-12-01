# Automation architecture and key decisions

## Layers

```
tests/                     business scenarios only, with no selectors and no waits
  │  uses
src/fixtures/              dependency injection: page objects, account, seedCart, production guard
  │  builds
src/pages/ + components/   one class per screen (+ shared Header); owns ALL selectors
  │  delegates to
src/elements/              Element wrapper: typed actions + validations, apply(step)
  │  reads
src/data/ + src/utils/     test data (products, customers, messages, routes), env, accounts, price math
```

Each layer only knows about the layer below it. A UI change touches one page object. A data
change touches one data file. Specs do not change for either.

## Key decisions

### 1. Locator strategy

- SauceDemo ships stable `data-test` attributes, so the config sets `testIdAttribute: 'data-test'`
  and `getByTestId()` targets them directly.
- `getByRole` is used where the accessible name is the contract: buttons such as Login, Checkout,
  Add to cart and Remove, and the Open Menu button. This also gives a small accessibility check
  for free.
- Product cards are scoped by visible name (`items.filter({ has: name })`), not by position or by
  the generated `add-to-cart-<slug>` ids. Tests therefore survive re-ordering, which matters for
  the sort tests.
- The sidebar links are `<a>` elements without `href`, so they have no `link` role. This was found
  while running the suite, and those links use `data-test` instead.
- Selectors live **only** in page-object `elements` factories. ESLint blocks `page.locator`,
  `page.getByRole`, `page.getByTestId` and `page.getByText` in `tests/`.

### 2. Element wrapper + step pattern

`Element` wraps a `Locator` with a name. It has:

- **actions**: type, clear, click, check, select, hover, press
- **validations**: visible, hidden, enabled, text, containText, attribute, class, css, value, count
- **custom checks**: `validateBadge`, `validateSorted`, `validateError`

`Element.apply(config)` uses an **exhaustive switch**. If you add a config type to the union
without handling it, compilation fails.

Specs and pages describe UI interactions as data:

```ts
await inventoryPage.execute(
  { sName: 'sortSelect', configs: [{ type: 'select', value: 'lohi' }] },
  { sName: 'itemPrices', configs: [{ type: 'validateSorted', order: 'asc', numeric: true }] },
);
```

`execute()` wraps each step in `test.step()`, so the HTML report and the trace show a readable
timeline such as `InventoryPage.itemPrices → validateSorted("asc", true)`.

**Type safety:** each page declares its selectors once, in an `elements(page)` factory, and extends
`BasePage<ReturnType<typeof elements>>`. That gives `Step<K>` the exact union of element names.
`sName: 'logniButton'` and `{ type: 'type' }` with no value are both compile errors.

The step pattern handles single-element interactions. Multi-element business actions, such as
`addToCart(...products)`, `expectLines()` and `expectOrderSummary()`, are page-object methods, so
specs read like the scenario rather than like a script.

**Adding a custom check**, for example `validateToast`:

1. Add `{ type: 'validateToast'; message: string }` to `CustomValidationConfig` in `steps.ts`.
2. Implement it in `validations.ts`.
3. Add a `case` in `Element.apply()`. The compiler points you to it.

### 3. Authentication and test isolation

- The `setup` project logs in once and saves `.auth/standard.json`. The cookie and localStorage are
  restored for every `standard-*` test, so shopping tests skip the UI login (it is tested
  separately in `guest-*`).
- SauceDemo keeps the cart in `localStorage`. Every test gets a fresh browser context, so carts
  never leak between tests and the suite is fully parallel.
- The `seedCart(...products)` fixture writes the cart through `addInitScript` before the first
  navigation. Checkout-form tests do not repeat the add-to-cart UI they are not testing, which is
  faster and reduces noise. The real UI path is still covered end-to-end by TC-K01 and TC-C01.
- The locked-out scenario uses a dedicated `LOCKED_*` account.

### 4. No hard waits

All synchronisation comes from Playwright auto-waiting and web-first assertions. Examples:

- After "Add to cart", the test waits for the button to become "Remove", which is the app's own
  confirmation.
- `validateSorted` uses `expect.poll`.

The `performance_glitch_user` test (TC-L02) proves this works with a multi-second delay.
`waitForTimeout` is banned by ESLint (`playwright/no-wait-for-timeout` plus a
`no-restricted-syntax` rule).

### 5. Test data management

| Data                       | Where                                    | Notes                                                                     |
| -------------------------- | ---------------------------------------- | ------------------------------------------------------------------------- |
| Credentials, base URL, env | `.env` / CI secrets → `src/utils/env.ts` | The only reader of `process.env`. Fails fast on missing or invalid values |
| Accounts                   | `getAccount(role)`                       | Typed `Role` union                                                        |
| Product catalogue          | `src/data/products.ts`                   | Name, price, cart id. The single source of truth for assertions           |
| Customers                  | `buildCustomer(overrides)`               | A builder that is unique per run, plus a data table of invalid rows       |
| Expected messages          | `src/data/messages.ts`                   | Exact-match error text                                                    |
| Routes                     | `src/data/routes.ts`                     | Shared by pages and access-control tests                                  |

Totals are **recomputed** from catalogue prices (`calculateTotals`, 8% tax), so the test checks
the app's arithmetic rather than its own copy of the expected numbers.

### 6. Assertions and failure diagnostics

- Every assertion message carries the element name: `[CartPage.itemNames] text`.
- List assertions compare whole arrays, such as cart line names in order. A missing, extra or
  re-ordered item fails with a diff.
- On failure you get a screenshot, a video, the error context (ARIA snapshot), and on CI a full
  trace on the first retry (`trace: 'on-first-retry'`). Open it with
  `npx playwright show-trace <trace.zip>`.
- Known defects are pinned with `annotation: { type: 'issue' }` rather than skipped. They show up
  in the report, and a product fix shows up as a test change.

### 7. Parallelism and browsers

- `fullyParallel: true`. The browser matrix is Chromium, Firefox and WebKit, narrowed with
  `BROWSERS=chromium,firefox`.
- The viewport is fixed at 1440×900 and applied after the device spread, so device presets cannot
  override it.
- Tags (`@smoke`, `@regression`, `@negative`, `@e2e`, `@known-defect`, `@guest`, `@standard`)
  drive selection with `--grep`.
- `@destructive` plus the `destructiveGuard` auto fixture skips state-changing tests when
  `TEST_ENV=production`. SauceDemo keeps all state client-side, so no current test needs the tag.
  The guard is in place for when the suite targets a real backend. Such tests should also use
  `test.describe.configure({ mode: 'serial' })`.

### 8. Tooling

- Strict TypeScript, with path aliases `@pages`, `@elements`, `@fixtures`, `@utils`, `@data` and
  `@components`.
- ESLint (typescript-eslint strict + eslint-plugin-playwright) and Prettier.
- A Husky pre-commit hook runs lint and typecheck.

## Adapting the role-based brief to SauceDemo

The framework brief assumes admin, manager and user roles. SauceDemo has no such roles. It has
demo personas: `standard_user`, `locked_out_user`, `problem_user` and `performance_glitch_user`.

- The `<ROLE>_USER` / `<ROLE>_PASSWORD` convention, `getAccount(role)` and the
  `.auth/<role>.json` setup are kept as-is.
- Roles became these personas.
- The per-role projects became `guest-*` and `standard-*`.
- "Negative access" became anonymous access to each protected route, plus the session after logout.

Adding a role means three changes:

1. Add it to `ROLES` in `env.ts`.
2. Add it to `AUTHENTICATED_ROLES` in `auth.setup.ts`.
3. Add a project in `playwright.config.ts`.

## CI/CD integration

**What ships here (`.github/workflows/`):**

| Workflow      | Trigger            | Runs                                                                                                                                                  |
| ------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pr.yml`      | PR, push to main   | lint, format check and typecheck, then `@smoke` on Chromium. Uploads the HTML report, plus traces on failure                                          |
| `nightly.yml` | 01:00 UTC + manual | Full regression on 3 browsers, split into **4 shards** (blob reports). A merge job combines them into one HTML + JSON report and writes a job summary |

Credentials come from repository **secrets** (`STANDARD_USER`, `LOCKED_PASSWORD`, ...).
`BASE_URL` and `TEST_ENV` come from repository **variables**.

**How I'd roll this into a team pipeline:**

1. **Gate merges on smoke.** Make the `PR checks` jobs required status checks. They take a few
   minutes and catch broken login, cart and checkout before review.
2. **Run against the PR's own deployment.** Point `BASE_URL` at the preview or staging URL that
   the deploy job outputs (`needs: deploy`), so tests verify the code in the PR, not production.
3. **Post-deploy verification.** After each staging and production deploy, run `@smoke` with
   `TEST_ENV` set. In production the `destructiveGuard` skips anything that changes data.
4. **Nightly / pre-release regression.** Run the sharded full matrix. Increase shards as the suite
   grows, since wall time scales with shard count.
5. **Reporting.** Publish the merged HTML report (GitHub Pages or S3) and post the job-summary
   table to Slack. Treat **flaky** (passed on retry) as a separate signal and track it, rather
   than hiding it behind retries.
6. **Ownership and quarantine.** A failing nightly opens or updates a ticket. A test that is flaky
   more than N times gets `@quarantine` and leaves the gating set until it is fixed.
7. **Secrets per environment.** Use GitHub Environments (staging and production) with their own
   secrets and required reviewers for production runs.
