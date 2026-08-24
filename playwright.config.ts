import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  // Auth-related specs share the backend's global /auth/login and /auth/register
  // rate-limit buckets (throttle:5,1 / throttle:6,1 per CONVENTIONS.md §6). Running
  // spec files in parallel workers can blow through those limits across files even
  // when an individual file serializes its own tests, so run the whole suite on one
  // worker.
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  // POST /auth/register does a live DNS check on the email domain plus an external
  // breached-password lookup (Laravel's Password::uncompromised()) — observed taking
  // ~7s end to end, well past Playwright's 5s default assertion timeout. Every spec
  // that registers a user and waits for the post-register redirect needs this.
  expect: {
    timeout: 15000,
  },
  use: {
    baseURL: "http://localhost:5273",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev -- --port=5273 --strictPort",
    url: "http://localhost:5273",
    reuseExistingServer: !process.env.CI,
  },
})
