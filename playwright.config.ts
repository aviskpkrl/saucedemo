import { defineConfig, devices, type Project, type ReporterDescription } from '@playwright/test';
import type { TestOptions } from './src/fixtures/options';
import { env } from './src/utils/env';
import { authFile } from './src/utils/accounts';

/**
 * Projects
 *  - setup                 logs in once per role, saves .auth/<role>.json
 *  - guest-<browser>       no storage state; login / access-control specs
 *  - standard-<browser>    starts authenticated as standard_user; shopping journey
 *
 * BROWSERS=chromium,firefox (env) narrows the browser matrix; default is all three.
 */
const ALL_BROWSERS = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const;
type BrowserName = keyof typeof ALL_BROWSERS;

const selectedBrowsers = (process.env.BROWSERS ?? 'chromium,firefox,webkit')
  .split(',')
  .map((b) => b.trim())
  .filter((b): b is BrowserName => b in ALL_BROWSERS);

const VIEWPORT = { width: 1440, height: 900 };

const browserProjects: Project<TestOptions>[] = selectedBrowsers.flatMap((browser) => [
  {
    name: `guest-${browser}`,
    testDir: './tests/guest',
    // Viewport is set AFTER the device spread so the device preset cannot override it.
    use: { ...ALL_BROWSERS[browser], viewport: VIEWPORT, storageState: undefined },
  },
  {
    name: `standard-${browser}`,
    testDir: './tests/standard',
    dependencies: ['setup'],
    use: {
      ...ALL_BROWSERS[browser],
      viewport: VIEWPORT,
      role: 'standard',
      storageState: authFile('standard'),
    },
  },
]);

// Shard-friendly reporting: CI shards emit blob reports that are merged afterwards.
const reporter: ReporterDescription[] = process.env.PW_BLOB
  ? [['blob'], ['list']]
  : [
      ['list'],
      ['html', { outputFolder: 'playwright-report', open: 'never' }],
      ['json', { outputFile: 'test-results/results.json' }],
    ];

export default defineConfig<TestOptions>({
  testDir: './tests',
  outputDir: 'test-results/artifacts',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 4 : undefined,
  reporter,

  // Explicit timeouts - nothing relies on implicit defaults.
  timeout: 30_000,
  expect: { timeout: 7_000 },
  globalTimeout: env.isCI ? 20 * 60_000 : undefined,

  use: {
    baseURL: env.baseUrl,
    // SauceDemo exposes stable `data-test` attributes; make getByTestId() use them.
    testIdAttribute: 'data-test',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: VIEWPORT },
    },
    ...browserProjects,
  ],
});
