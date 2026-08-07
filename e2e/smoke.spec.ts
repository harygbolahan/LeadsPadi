import { expect, test } from "@playwright/test"

test("app shell loads and auth pages are reachable", async ({ page }) => {
  await page.goto("/login")
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible()

  await page.getByRole("link", { name: /create account/i }).click()
  await expect(page).toHaveURL(/\/register$/)
})
