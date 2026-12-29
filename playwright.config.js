// @ts-check
const fs = require('node:fs');
const { defineConfig, devices } = require('@playwright/test');

const hasSystemChrome = fs.existsSync('/opt/google/chrome/chrome') || process.platform === 'win32';
const browserChannel = process.env.PW_CHANNEL || (hasSystemChrome ? 'chrome' : undefined);

module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:8089',
    trace: 'on-first-retry',
    channel: browserChannel,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: browserChannel,
      },
    },
  ],
  webServer: {
    command: 'npx http-server -p 8089 -c-1',
    url: 'http://localhost:8089',
    reuseExistingServer: true,
  },
});
