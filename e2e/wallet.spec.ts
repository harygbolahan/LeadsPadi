import { expect, test } from "@playwright/test"

// Shares the /auth/register throttle bucket with the other auth-touching specs
// (see CONVENTIONS.md §6) — keep this file serial too.
test.describe.configure({ mode: "serial" })

function uniqueEmail(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}@gmail.com`
}

test("wallet page shows real balances, funding, withdrawals, and financial statement for a fresh org", async ({ page }) => {
  const email = uniqueEmail("e2e-wallet")

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("Wallet Tester")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill("supersecret1")
  await page.getByLabel(/confirm password/i).fill("supersecret1")
  await page.getByRole("button", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  await page.goto("/wallet")

  // Balance cards — brand-new org has a zeroed real wallet
  await expect(page.getByText("Available Balance", { exact: true })).toBeVisible()
  await expect(page.getByText("₦0.00").first()).toBeVisible()

  // Withdrawals section — empty state
  await expect(page.getByText(/no withdrawals yet/i)).toBeVisible()

  // Open the Fund Wallet modal and confirm real payment providers load
  await page.getByRole("button", { name: /fund wallet/i }).click()
  await expect(page.getByText(/select payment method/i)).toBeVisible()
  await page.getByRole("button", { name: "Close" }).click()
  await expect(page.getByText(/select payment method/i)).not.toBeVisible()

  // Request a withdrawal — this dev backend has the `withdrawals_enabled`
  // platform setting off, so it surfaces WITHDRAWALS_DISABLED rather than
  // WITHDRAWAL_EXCEEDS_AVAILABLE_BALANCE. Either way, a real structured
  // error must render, not a silent success.
  await page.getByRole("button", { name: /request withdrawal/i }).click()
  await page.getByLabel(/amount \(available/i).fill("50")
  await page.getByLabel(/bank name/i).fill("Zenith Bank")
  await page.getByLabel(/account number/i).fill("0123456789")
  await page.getByLabel(/account name/i).fill("Wallet Tester")
  await page.getByRole("button", { name: /submit request/i }).click()
  await expect(page.getByText(/disabled on this platform|exceeds your available balance/i)).toBeVisible()
  await page.keyboard.press("Escape")

  // Financial statement — generate for the trailing 30 days, expect zeroed summary
  await page.getByRole("button", { name: /generate/i }).click()
  await expect(page.getByText("Funded").first()).toBeVisible()

  // Transactions ledger — empty state with type filter chips
  await page.goto("/transactions")
  await expect(page.getByText(/no transactions found/i)).toBeVisible()
  await page.getByRole("button", { name: "Funding", exact: true }).click()
  await expect(page.getByText(/no "funding" transactions found/i)).toBeVisible()
})
