import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: /.*\.spec\.ts/,
  workers: 1,
  timeout: 90000,
  expect: { timeout: 20000 },
  use: {
    baseURL: process.env.TEST_URL || 'http://127.0.0.1:3200',
    viewport: { width: 1280, height: 800 },
    channel: existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined,
    launchOptions: {
      args:
        process.env.TEST_D3D11 === '1'
          ? ['--use-angle=d3d11']
          : [
              '--enable-unsafe-swiftshader',
              '--use-angle=swiftshader',
              '--ignore-gpu-blocklist',
              '--use-gl=angle',
            ],
    },
    screenshot: 'only-on-failure',
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: 'npm start -- --hostname 127.0.0.1 -p 3200',
        url: 'http://127.0.0.1:3200',
        reuseExistingServer: true,
        timeout: 100000,
      },
})
