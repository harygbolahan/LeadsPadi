import { expect, test } from "@playwright/test"

// Shares the /auth/register throttle bucket with the other auth-touching specs
// (see CONVENTIONS.md §6) — keep this file serial too.
test.describe.configure({ mode: "serial" })

function uniqueEmail() {
  return `e2e-support-${Date.now()}-${Math.floor(Math.random() * 100000)}@gmail.com`
}

test("support tickets: empty state, create, thread view, and reply against the real backend", async ({ page }) => {
  const email = uniqueEmail()

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("Support Tester")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill("supersecret1")
  await page.getByLabel(/confirm password/i).fill("supersecret1")
  await page.getByRole("button", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  await page.goto("/support")
  await expect(page.getByText(/no tickets open/i)).toBeVisible()

  // Create a real ticket.
  await page.getByRole("button", { name: /create ticket/i }).click()
  await page.locator("select").selectOption("high")
  await page.getByPlaceholder(/brief summary/i).fill("Campaign not syncing to ad network")
  await page.getByPlaceholder(/provide details/i).fill("My campaign has been stuck in pending sync for 2 hours.")
  await page.getByRole("button", { name: /submit support ticket/i }).click()
  await expect(page.getByText(/ticket submitted/i)).toBeVisible()

  // It shows up in the list with a real status/priority badge.
  await expect(page.getByText("Campaign not syncing to ad network")).toBeVisible()
  await expect(page.getByText("Open", { exact: true })).toBeVisible()
  await expect(page.getByText("High", { exact: true })).toBeVisible()

  // Open the thread.
  await page.getByText("Campaign not syncing to ad network").click()
  await expect(page).toHaveURL(/\/support\/.+/)
  await expect(page.getByText("My campaign has been stuck in pending sync for 2 hours.")).toBeVisible()

  // Reply — this flips pending→open server-side (already open here, stays open).
  await page.getByPlaceholder(/write a reply/i).fill("Following up — any update on this?")
  await page.getByRole("button", { name: /send reply/i }).click()
  await expect(page.getByText("Following up — any update on this?")).toBeVisible()
})
