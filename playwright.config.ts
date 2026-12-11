import { defineConfig, devices } from '@playwright/test';

const UI_BASE_URL = process.env.UI_BASE_URL ?? 'https://www.saucedemo.com';
const API_BASE_URL = process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com';
const isCI = !!process.env.CI;

// Visual comparison only runs inside the official Playwright image (ADR 0008).
// scripts/visual-docker.sh sets PW_VISUAL, so a plain run on a Mac never tries to
// compare against baselines that were rendered on Linux.
const visualProjects = process.env.PW_VISUAL
  ? [
      {
        name: 'visual',
        testDir: './tests/visual',
        use: { ...devices['Desktop Chrome'], baseURL: UI_BASE_URL },
      },
    ]
  : [];

export default defineConfig({
  testDir: './tests',
  // The agent seed only runs inside an agent session (see .mcp.json).
  testIgnore: process.env.PLAYWRIGHT_AGENTS ? [] : ['**/seed.spec.ts'],
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: isCI
    ? [['list'], ['html', { open: 'never' }], ['github']]
    : [['list'], ['html', { open: 'on-failure' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    testIdAttribute: 'data-test',
  },
  projects: [
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: UI_BASE_URL },
    },
    {
      name: 'ui-mobile',
      testDir: './tests/ui',
      grep: /@smoke/,
      use: { ...devices['Pixel 7'], baseURL: UI_BASE_URL },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: API_BASE_URL,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
    ...visualProjects,
  ],
});
