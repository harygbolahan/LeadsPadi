import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { setAuthToken } from "@/lib/apiClient"
import { useAuthStore, type User } from "@/stores/authStore"
import { OrganizationPanel } from "./OrganizationPanel"

const ORG_ID = "3b2e9f10-7a4c-4d1b-9e2a-6c8f1a0b2d33"

const owner: User = {
  id: "9c1f6b2e-1a3d-4e2f-8b3a-2f6a9d0c1e11",
  name: "Jane Owner",
  email: "jane@example.com",
  phone: null,
  email_verified_at: "2026-01-01T00:00:00Z",
  two_factor_enabled: false,
  current_organization_id: ORG_ID,
  last_login_at: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
}

const teammate: User = {
  ...owner,
  id: "aaaaaaaa-1a3d-4e2f-8b3a-2f6a9d0c1e11",
  name: "Sam Teammate",
  email: "sam@example.com",
}

const organization = {
  id: ORG_ID,
  name: "Acme Corp",
  slug: "acme-corp",
  currency_code: "NGN",
  billing_mode: "wallet" as const,
  is_suspended: false,
  company_registration_number: null,
  company_address: null,
  tax_id: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
}

function membersFixture() {
  return [
    { id: 1, role: "owner" as const, joined_at: "2026-01-01T00:00:00Z", user: owner },
    { id: 2, role: "member" as const, joined_at: "2026-01-02T00:00:00Z", user: teammate },
  ]
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

function renderPanel(currentUser: User) {
  setAuthToken("1|abc")
  useAuthStore.setState({ user: currentUser, isAuthenticated: true, isInitializing: false })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const onNotify = vi.fn()
  render(
    <QueryClientProvider client={queryClient}>
      <OrganizationPanel onNotify={onNotify} />
    </QueryClientProvider>,
  )
  return { onNotify }
}

describe("OrganizationPanel", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
    setAuthToken(null)
    useAuthStore.setState({ user: null, isAuthenticated: false, isInitializing: true })
  })

  it("renders the organization profile and member list", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/members")) return Promise.resolve(jsonResponse({ data: membersFixture() }))
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderPanel(owner)

    expect(await screen.findByText("Acme Corp")).toBeInTheDocument()
    expect(await screen.findByText("Sam Teammate")).toBeInTheDocument()
    expect(screen.getAllByText(/owner/i).length).toBeGreaterThan(0)
  })

  it("lets an owner invite a member and shows it in the session invitations list", async () => {
    const user = userEvent.setup()
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/invitations")) {
        return Promise.resolve(
          jsonResponse(
            {
              data: {
                id: "inv-1",
                email: "newperson@example.com",
                role: "member",
                is_accepted: false,
                is_expired: false,
                expires_at: "2026-08-14T00:00:00Z",
                invited_by: owner,
                created_at: "2026-08-07T00:00:00Z",
              },
            },
            201,
          ),
        )
      }
      if (url.includes("/members")) return Promise.resolve(jsonResponse({ data: membersFixture() }))
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    const { onNotify } = renderPanel(owner)

    await screen.findByText("Acme Corp")
    await user.click(screen.getByRole("button", { name: /invite member/i }))
    await user.type(await screen.findByLabelText(/email address/i), "newperson@example.com")
    await user.click(screen.getByRole("button", { name: /send invitation/i }))

    expect(await screen.findByText(/invitations sent this session/i)).toBeInTheDocument()
    expect(screen.getByText("newperson@example.com")).toBeInTheDocument()
    expect(onNotify).toHaveBeenCalledWith(expect.stringContaining("newperson@example.com"))
  })

  it("hides management controls for a plain member", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/members")) {
        return Promise.resolve(
          jsonResponse({
            data: [
              { id: 1, role: "owner" as const, joined_at: "2026-01-01T00:00:00Z", user: owner },
              { id: 2, role: "member" as const, joined_at: "2026-01-02T00:00:00Z", user: teammate },
            ],
          }),
        )
      }
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderPanel(teammate)

    await screen.findByText("Acme Corp")
    expect(screen.queryByRole("button", { name: /invite member/i })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /edit organization profile/i })).not.toBeInTheDocument()
  })

  it("lets an admin change a member's role", async () => {
    const user = userEvent.setup()
    const admin: User = { ...owner, id: "bbbb1111-1a3d-4e2f-8b3a-2f6a9d0c1e11", name: "Al Admin" }
    fetchMock.mockImplementation((url: string, init?: RequestInit) => {
      if (init?.method === "PATCH" && url.includes("/members/")) {
        return Promise.resolve(jsonResponse({ message: "Member role updated." }))
      }
      if (url.includes("/members")) {
        return Promise.resolve(
          jsonResponse({
            data: [
              { id: 1, role: "owner" as const, joined_at: "2026-01-01T00:00:00Z", user: owner },
              { id: 2, role: "admin" as const, joined_at: "2026-01-02T00:00:00Z", user: admin },
              { id: 3, role: "member" as const, joined_at: "2026-01-03T00:00:00Z", user: teammate },
            ],
          }),
        )
      }
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderPanel(admin)

    const row = (await screen.findByText("Sam Teammate")).closest("div.flex.items-center.justify-between")
    expect(row).not.toBeNull()
    const select = within(row as HTMLElement).getByRole("combobox")
    await user.selectOptions(select, "admin")

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(`/organizations/${ORG_ID}/members/${teammate.id}`),
      expect.objectContaining({ method: "PATCH" }),
    )
  })
})
