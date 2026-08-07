import { expect, test } from "@playwright/test"

// The backend throttles /auth/register (6/min) and /auth/login (5/min) per CONVENTIONS.md §6.
// Run this file's tests serially so a full suite run — which needs a handful of register/login
// calls — can't blow through that limit by firing them all in parallel.
test.describe.configure({ mode: "serial" })

// Registration validates the email's domain via DNS (see docs/frontend-integration/user/auth.md),
// so example.com/test-style domains without real DNS records get rejected — use a real deliverable domain.
function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.floor(Math.random() * 100000)}@gmail.com`
}

test("registers against the real backend, lands on the dashboard, and can log out", async ({ page }) => {
  const email = uniqueEmail()

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("E2E Tester")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill("supersecret1")
  await page.getByLabel(/confirm password/i).fill("supersecret1")
  await page.getByRole("button", { name: /create account/i }).click()

  await expect(page).toHaveURL(/\/dashboard$/)

  await page.getByRole("button", { name: /e2e/i }).click()
  await page.getByRole("menuitem", { name: /sign out/i }).click()

  // Header's logout handler sends the user to the public landing page, not /login
  await expect(page).toHaveURL("http://localhost:5173/")
  await expect(page.getByRole("link", { name: /^sign in$/i })).toBeVisible()
})

test("logs in with valid credentials and reaches the dashboard", async ({ page, request }) => {
  const email = uniqueEmail()
  const password = "supersecret1"

  const registerResponse = await request.post("http://localhost:8000/api/v1/auth/register", {
    data: { name: "E2E Login Tester", email, password, password_confirmation: password },
  })
  expect(registerResponse.ok()).toBeTruthy()

  await page.goto("/login")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill(password)
  await page.getByRole("button", { name: /sign in to dashboard/i }).click()

  await expect(page).toHaveURL(/\/dashboard$/)
})

test("stays authenticated after a page reload", async ({ page }) => {
  const email = uniqueEmail()
  const password = "supersecret1"

  await page.goto("/register")
  await page.getByLabel(/full name/i).fill("E2E Reload Tester")
  await page.getByLabel(/work email/i).fill(email)
  await page.getByLabel(/^password$/i).fill(password)
  await page.getByLabel(/confirm password/i).fill(password)
  await page.getByRole("button", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  await page.reload()

  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByRole("button", { name: /e2e/i })).toBeVisible()
})

test("shows an error on invalid login credentials against the real backend", async ({ page }) => {
  await page.goto("/login")
  await page.getByLabel(/work email/i).fill("nonexistent-e2e-user@example.com")
  await page.getByLabel(/^password$/i).fill("wrong-password")
  await page.getByRole("button", { name: /sign in to dashboard/i }).click()

  await expect(page.getByText(/credentials/i)).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})
