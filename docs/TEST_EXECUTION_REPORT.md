# Test execution report

|                |                                                                   |
| -------------- | ----------------------------------------------------------------- |
| **Date**       | 2026-12-01                                                        |
| **Target**     | https://www.saucedemo.com (`TEST_ENV=staging`)                    |
| **Playwright** | 1.65.1 · Node 20.20.2 · Linux                                     |
| **Command**    | `BROWSERS=chromium npm test` (SauceDemo demo-account variables)   |
| **Mode**       | `fullyParallel`, 6 workers, 0 retries                             |
| **Artifacts**  | `playwright-report/` (HTML), `test-results/` (JSON and artifacts) |

## Summary

| Total | ✅ Passed | ❌ Failed | ⚠️ Flaky | ⏭️ Skipped | Duration |
| ----- | --------- | --------- | -------- | ---------- | -------- |
| 30    | 30        | 0         | 0        | 0          | 15.0s    |

| Project           | Passed | Failed | Flaky | Skipped |
| ----------------- | ------ | ------ | ----- | ------- |
| setup             | 1      | 0      | 0     | 0       |
| guest-chromium    | 14     | 0      | 0     | 0       |
| standard-chromium | 15     | 0      | 0     | 0       |

The 30 tests include the authentication setup plus 29 scenarios. This report records one
Chromium run; Firefox and WebKit are configured in `playwright.config.ts` but were not run here.

## Other checks

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run format:check` — passed.

## Failure diagnostics

The Playwright configuration captures screenshots on failure, retains video on failure, and
captures a trace on the first retry. These settings are configured but were not exercised because
the recorded test run had no failures.

## Known product defects covered

The suite pins current behavior for the known empty-cart checkout and zero-price formatting gaps,
plus the `problem_user` last-name defect. See [docs/TEST_CASES.md](TEST_CASES.md) for scenario
details and evidence.
