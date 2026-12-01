# SauceDemo — Playwright E2E suite

A TypeScript Playwright framework covering the core e-commerce journey on
<https://www.saucedemo.com>: login, inventory, cart, checkout and confirmation, plus 15 negative
scenarios.

| Doc                                                            | What                                                        |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)                   | Architecture, key decisions, and the CI/CD integration plan |
| [docs/TEST_CASES.md](docs/TEST_CASES.md)                       | Scenario catalogue, traceability, defects found             |
| [docs/TEST_EXECUTION_REPORT.md](docs/TEST_EXECUTION_REPORT.md) | Results of the latest recorded run                          |

## Setup

Requires Node 20+.

```bash
npm ci
```

```bash
npx playwright install --with-deps
```

```bash
cp .env.example .env
```

`.env` holds `BASE_URL`, `TEST_ENV` (`local` | `staging` | `production`) and `<ROLE>_USER` /
`<ROLE>_PASSWORD` for the `standard`, `locked`, `problem` and `performance` roles. The suite fails
fast with a clear message if any of them is missing. `.env` is git-ignored.

## Running

| Command                                 | Runs                                                 |
| --------------------------------------- | ---------------------------------------------------- |
| `npm test`                              | Everything, all browsers, in parallel                |
| `npm run test:smoke`                    | `@smoke` only                                        |
| `npm run test:regression`               | `@regression` only                                   |
| `npm run test:chromium`                 | Setup + guest + standard on Chromium                 |
| `npm run test:guest`                    | Login / access-control specs (Chromium)              |
| `npm run test:standard`                 | Shopping-journey specs as `standard_user` (Chromium) |
| `npm run test:ui`                       | Playwright UI mode                                   |
| `npm run report`                        | Open the last HTML report                            |
| `npm run lint` / `typecheck` / `format` | Static checks                                        |

Useful flags:

- `BROWSERS=chromium,firefox npm test` narrows the browser matrix.
- `npx playwright test --grep @negative` filters by tag.
- `--workers=4` sets the worker count.
- `--repeat-each=3` checks for flakiness.
- `--headed` and `--debug` are for local debugging.

## Reports and diagnostics

- **HTML**: `playwright-report/index.html` (`npm run report`)
- **JSON**: `test-results/results.json`. `node scripts/report-summary.mjs` turns it into a
  Markdown summary.
- **On failure**: a screenshot and a video for every failed test. On CI (`CI=1`, 2 retries) there
  is also a trace on the first retry. All of these are under `test-results/artifacts/` and linked
  from the HTML report.

## Project layout

```
playwright.config.ts      projects (setup / guest-* / standard-*), timeouts, reporters, artifacts
src/
  elements/               Element wrapper, actions, validations, typed Step configs
  components/             Component base + shared Header
  pages/                  BasePage + one page object per screen (all selectors live here)
  fixtures/               test.extend: page objects, account, seedCart, @destructive guard
  data/                   products, customers (builder), messages, routes
  utils/                  env (only reader of process.env), accounts, price math
tests/
  auth.setup.ts           logs in once per role → .auth/<role>.json
  guest/                  login, access control, problem_user (no stored session)
  standard/               inventory, cart, checkout (pre-authenticated)
scripts/report-summary.mjs
.github/workflows/        pr.yml (lint + typecheck + smoke), nightly.yml (sharded regression)
```

## Tags

| Tag                    | Meaning                                                       |
| ---------------------- | ------------------------------------------------------------- |
| `@smoke`               | Critical path. Gates PRs                                      |
| `@regression`          | Everything else                                               |
| `@negative`            | Negative scenarios                                            |
| `@e2e`                 | Full purchase journey                                         |
| `@known-defect`        | Pins a known product bug                                      |
| `@guest` / `@standard` | Which account the test runs as                                |
| `@destructive`         | Changes shared state. Auto-skipped when `TEST_ENV=production` |

## CI (GitHub Actions)

- **`pr.yml`**: on every PR and push to `main`, runs lint, format check, typecheck, then smoke on
  Chromium. It uploads the HTML report, plus traces, screenshots and videos on failure.
- **`nightly.yml`**: at 01:00 UTC (or manually), runs the full regression on Chromium, Firefox and
  WebKit across 4 shards. A merge job combines the shards into one HTML + JSON report and writes
  the results table to the job summary.

Configure these in **Settings → Secrets and variables → Actions**:

- **Secrets**: `STANDARD_USER`, `STANDARD_PASSWORD`, `LOCKED_USER`, `LOCKED_PASSWORD`,
  `PROBLEM_USER`, `PROBLEM_PASSWORD`, `PERFORMANCE_USER`, `PERFORMANCE_PASSWORD`. The values are
  on the SauceDemo login page.
- **Variables (optional)**: `BASE_URL`, `TEST_ENV`.

## Git hooks

Husky runs `lint` and `typecheck` before each commit. The hook installs on `npm ci` once the
project is inside a git repository.

happy testing
# saucedemo
