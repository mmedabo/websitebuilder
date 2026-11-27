import { defineConfig, devices } from '@playwright/test'

// End-to-end tests against the built concept (dist/). Build first: npm run build. Then: npm test.
// Env:
//   BASE        base path of the build under test (default '/')
//   PW_CHROMIUM path to a local Chromium; runs the Chromium projects only
//   CI          set by GitHub Actions: retries once, forbids test.only

declare const process: { env: Record<string, string | undefined> }

const BASE = process.env.BASE ?? '/'
const PORT = 4181
const LOCAL_CHROMIUM = process.env.PW_CHROMIUM

// SwiftShader gives headless Chromium a software WebGL, so the 3D scenes render.
const chromiumLaunch = {
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  ...(LOCAL_CHROMIUM ? { executablePath: LOCAL_CHROMIUM } : {}),
}

const projects = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, launchOptions: chromiumLaunch } },
  { name: 'mobile-chrome', use: { ...devices['Pixel 7'], launchOptions: chromiumLaunch } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
  { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
  { name: 'mobile-safari', use: { ...devices['iPhone 14'] } },
]

export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results',
  timeout: process.env.CI ? 120_000 : 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}${BASE}`, trace: 'retain-on-failure' },
  projects: LOCAL_CHROMIUM ? projects.filter((p) => p.name.includes('chrom')) : projects,
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}${BASE}`,
    env: { BASE },
    reuseExistingServer: !process.env.CI,
  },
})
