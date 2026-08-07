import { expect, test } from "@playwright/test"

// Shares the /auth/register throttle bucket with the other auth-touching specs
// (see CONVENTIONS.md §6) — keep this file serial too.
test.describe.configure({ mode: "serial" })

function uniqueEmail() {
  return `e2e-settings-${Date.now()}-${Math.floor(Math.random() * 100000)}@gmail.com`
}

test("settings page: real profile edit, password validation, sessions, notification prefs, and 2FA setup", async ({ page }) => {
  const email = uniqueEmail()

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("Settings Tester")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill("supersecret1")
  await page.getByLabel(/confirm password/i).fill("supersecret1")
  await page.getByRole("button", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  await page.goto("/settings")

  // Real profile data, not the old hardcoded mock name.
  await expect(page.getByRole("heading", { name: "Settings Tester" })).toBeVisible()
  await expect(page.getByText(email).first()).toBeVisible()

  // Edit profile — rename and confirm it round-trips through the real API.
  await page.getByRole("button", { name: /edit profile/i }).first().click()
  const nameInput = page.getByLabel(/full name/i)
  await nameInput.fill("Settings Tester Updated")
  await page.getByRole("button", { name: /save changes/i }).click()
  await expect(page.getByText(/profile information updated successfully/i)).toBeVisible()
  await expect(page.getByRole("heading", { name: "Settings Tester Updated" })).toBeVisible()

  // Wrong current password surfaces the real INVALID_CURRENT_PASSWORD error.
  await page.getByRole("button", { name: /change password/i }).first().click()
  await page.getByLabel(/current password/i).fill("wrongpassword123")
  await page.getByLabel(/^new password$/i).fill("brandnewsecret1")
  await page.getByLabel(/confirm new password/i).fill("brandnewsecret1")
  await page.getByRole("button", { name: /update password/i }).click()
  await expect(page.getByText(/current password is incorrect/i)).toBeVisible()
  await page.keyboard.press("Escape")

  // Active sessions — the session that made this request shows as current.
  await expect(page.getByText("This device")).toBeVisible()

  // Notification preferences load from the real endpoint and are toggleable.
  await expect(page.getByText("Support ticket reply")).toBeVisible()

  // 2FA setup — real secret/QR/recovery codes from POST /auth/two-factor/enable.
  await page.getByRole("button", { name: /manage 2fa/i }).click()
  await expect(page.getByText(/save your recovery codes/i)).toBeVisible()
  await expect(page.getByText(/secret:/i)).toBeVisible()
  const enableButton = page.getByRole("button", { name: /^enable 2fa$/i })
  await expect(enableButton).toBeDisabled()
  await page.getByRole("checkbox", { name: /i've saved these recovery codes/i }).check()
  await expect(enableButton).toBeDisabled() // still disabled — 6-digit code not entered
})
