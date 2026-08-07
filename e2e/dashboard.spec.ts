import { expect, test } from "@playwright/test"

// Shares the /auth/register throttle bucket with the other auth-touching specs
// (see CONVENTIONS.md §6) — keep this file serial too.
test.describe.configure({ mode: "serial" })

function uniqueEmail() {
  return `e2e-dash-${Date.now()}-${Math.floor(Math.random() * 100000)}@gmail.com`
}

test("shows real (empty) wallet, campaign, and transaction data for a brand-new organization", async ({ page }) => {
  const email = uniqueEmail()

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("Dash Tester")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill("supersecret1")
  await page.getByLabel(/confirm password/i).fill("supersecret1")
  await page.getByRole("button", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  // Wallet summary — brand-new org has a zeroed real wallet, not mock data
  await expect(page.getByText("Dash Tester").first()).toBeVisible()
  await expect(page.getByText(/0 active campaigns currently running/i)).toBeVisible()
  await expect(page.getByText("₦0.00").first()).toBeVisible()

  // Recent campaigns — empty state, not the old mock campaign list
  await expect(page.getByText(/no campaigns yet/i)).toBeVisible()

  // Recent transactions — empty state
  await expect(page.getByText(/no transactions found/i)).toBeVisible()

  // Campaign performance — real org stats series, zeroed
  await expect(page.getByText("Units Completed")).toBeVisible()
  await expect(page.getByText("0").first()).toBeVisible()
})
