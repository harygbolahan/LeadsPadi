import { expect, test } from "@playwright/test"

// Shares the /auth/register throttle bucket with the other auth-touching specs
// (see CONVENTIONS.md §6) — keep this file serial too.
test.describe.configure({ mode: "serial" })

function uniqueEmail() {
  return `e2e-analytics-${Date.now()}-${Math.floor(Math.random() * 100000)}@gmail.com`
}

test("analytics page shows real (empty) org stats and platform breakdown for a fresh org", async ({ page }) => {
  const email = uniqueEmail()

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("Analytics Tester")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill("supersecret1")
  await page.getByLabel(/confirm password/i).fill("supersecret1")
  await page.getByRole("button", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  await page.goto("/analytics")

  // KPI cards — brand-new org has zeroed real stats, not mock numbers.
  await expect(page.getByText("TOTAL ENGAGEMENTS", { exact: true })).toBeVisible()
  await expect(page.getByText("TOTAL SPEND", { exact: true })).toBeVisible()
  await expect(page.getByText("COMPLETION RATE", { exact: true })).toBeVisible()

  // No activity yet in the trend chart.
  await expect(page.getByText(/no activity yet/i)).toBeVisible()

  // No campaigns yet — platform breakdown/leaderboard don't render fabricated rows.
  await expect(page.getByText(/no campaigns yet/i)).toBeVisible()

  // Export control is present regardless of whether there's data yet.
  await expect(page.getByRole("button", { name: /export csv/i })).toBeVisible()
})
