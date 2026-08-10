import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { setAuthToken } from "@/lib/apiClient"
import { RegisterPage } from "./RegisterPage"

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

describe("RegisterPage", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    setAuthToken(null)
  })

  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
  })

  it("renders the registration form", () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole("heading", { name: /create account/i })).toBeInTheDocument()
  })

  it("shows the first validation error on a duplicate email", async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          message: "The given data was invalid.",
          error_code: "VALIDATION_FAILED",
          errors: { email: ["The email has already been taken."] },
        },
        422,
      ),
    )

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText(/full name/i), "Jane Advertiser")
    await user.type(screen.getByLabelText(/username/i), "jane_advertiser")
    await user.type(screen.getByLabelText(/^email$/i), "jane@example.com")
    await user.type(screen.getByLabelText(/phone number/i), "+15550001111")
    await user.type(screen.getByLabelText(/^password$/i), "supersecret1")
    await user.type(screen.getByLabelText(/confirm password/i), "supersecret1")
    await user.click(screen.getByRole("button", { name: /create account/i }))

    expect(await screen.findByText(/the email has already been taken/i)).toBeInTheDocument()
  })
})
