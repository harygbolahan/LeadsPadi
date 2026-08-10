import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { setAuthToken } from "@/lib/apiClient"
import { LoginPage } from "./LoginPage"

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

function renderLoginPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe("LoginPage", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    setAuthToken(null)
  })

  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
  })

  it("renders the sign-in form", () => {
    renderLoginPage()

    expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /sign in to dashboard/i })).toBeInTheDocument()
  })

  it("shows an error message on invalid credentials", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue(
      jsonResponse({ message: "These credentials do not match our records.", error_code: "INVALID_CREDENTIALS" }, 401),
    )

    renderLoginPage()

    await user.type(screen.getByLabelText(/username \/ email address/i), "jane@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "wrong-password")
    await user.click(screen.getByRole("button", { name: /sign in to dashboard/i }))

    expect(await screen.findByText(/these credentials do not match our records/i)).toBeInTheDocument()
  })

  it("prompts for a 2FA code when the account requires it", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue(
      jsonResponse({ message: "The two factor code is invalid.", error_code: "INVALID_TWO_FACTOR_CODE" }, 422),
    )

    renderLoginPage()

    await user.type(screen.getByLabelText(/username \/ email address/i), "jane@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "correct-password")
    await user.click(screen.getByRole("button", { name: /sign in to dashboard/i }))

    expect(await screen.findByLabelText(/authentication code/i)).toBeInTheDocument()
  })

  it("offers a resend-verification action when the account isn't verified", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ message: "This action requires a verified email address.", error_code: "EMAIL_VERIFICATION_REQUIRED" }, 403),
    )

    renderLoginPage()

    await user.type(screen.getByLabelText(/username \/ email address/i), "jane@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "correct-password")
    await user.click(screen.getByRole("button", { name: /sign in to dashboard/i }))

    const resendButton = await screen.findByRole("button", { name: /resend verification email/i })

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ message: "If that email is registered and not yet verified, a new verification link has been sent." }),
    )
    await user.click(resendButton)

    expect(await screen.findByText(/a new link is on its way/i)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringContaining("/auth/email/resend-verification"),
      expect.objectContaining({ method: "POST" }),
    )
  })
})
