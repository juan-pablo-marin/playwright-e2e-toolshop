import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const isCI = !!process.env.CI;

// Gherkin feature files are compiled into Playwright specs under .features-gen
const bddTestDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['src/steps/**/*.ts', 'src/fixtures.ts'],
});

export default defineConfig({
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  // Scenarios tagged @bot-protected hit a Cloudflare human check when run from
  // CI data centers. They are not worked around; they simply run locally only.
  grepInvert: isCI ? /@bot-protected/ : undefined,
  // The target is a shared public demo, so allow a retry for network hiccups
  // and keep concurrency low to be a polite guest.
  retries: isCI ? 2 : 1,
  workers: isCI ? 2 : 3,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ...(isCI ? [['github'] as const] : []),
  ],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://practicesoftwaretesting.com',
    testIdAttribute: 'data-test',
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testDir: 'tests/api',
      use: { baseURL: process.env.API_URL ?? 'https://api.practicesoftwaretesting.com' },
    },
    {
      name: 'chromium',
      testDir: bddTestDir,
      use: { ...devices['Desktop Chrome'], channel: process.env.PW_CHANNEL },
    },
    {
      name: 'firefox',
      testDir: bddTestDir,
      use: { ...devices['Desktop Firefox'] },
    },
  ],
});
