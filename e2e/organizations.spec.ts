import { expect, test } from "@playwright/test"

// Shares the /auth/register and /auth/login throttle buckets with auth.spec.ts
// (see CONVENTIONS.md §6) — keep this file's tests serial too.
test.describe.configure({ mode: "serial" })

function uniqueEmail(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}@gmail.com`
}

test("shows the org profile and members list, supports editing and inviting", async ({ page }) => {
  const email = uniqueEmail("e2e-org")

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("Org Owner")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/organization name/i).fill("Acme E2E Corp")
  await page.getByLabel(/^password$/i).fill("supersecret1")
  await page.getByLabel(/confirm password/i).fill("supersecret1")
  await page.getByRole("button", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  // Header shows the active org name once /organizations/{id} resolves.
  await expect(page.getByText("Acme E2E Corp")).toBeVisible()

  await page.goto("/settings")

  // Organization profile card
  await expect(page.getByText("Acme E2E Corp").first()).toBeVisible()
  await expect(page.getByText("NGN")).toBeVisible()

  // Members card — the registering user is the sole owner
  await expect(page.getByText(/org owner/i).first()).toBeVisible()
  await expect(page.getByText(/owner/i).first()).toBeVisible()

  // Edit the organization profile
  await page.getByRole("button", { name: /edit organization profile/i }).click()
  const nameInput = page.getByLabel(/organization name/i)
  await nameInput.fill("Acme E2E Corp Renamed")
  await page.getByRole("button", { name: /save changes/i }).click()
  await expect(page.getByText("Acme E2E Corp Renamed").first()).toBeVisible()

  // Invite a teammate — invitations aren't listable server-side, so the UI
  // only shows what was created this session (see OrganizationPanel).
  const inviteEmail = uniqueEmail("teammate")
  await page.getByRole("button", { name: /invite member/i }).click()
  await page.getByLabel(/email address/i).fill(inviteEmail)
  await page.getByRole("button", { name: /send invitation/i }).click()

  await expect(page.getByText(/invitations sent this session/i)).toBeVisible()
  await expect(page.getByText(inviteEmail).last()).toBeVisible()

  // Revoke it — the whole "sent this session" panel unmounts once the list is empty
  await page.getByRole("button", { name: /revoke/i }).click()
  await expect(page.getByText(/invitations sent this session/i)).not.toBeVisible()
})
