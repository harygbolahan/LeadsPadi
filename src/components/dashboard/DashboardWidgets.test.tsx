import { render, screen } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { setAuthToken } from "@/lib/apiClient"
import { useAuthStore, type User } from "@/stores/authStore"
import { WalletSummaryCard } from "./WalletSummaryCard"
import { RecentCampaignsTable } from "./RecentCampaignsTable"
import { RecentTransactions } from "./RecentTransactions"
import { CampaignPerformanceChart } from "./CampaignPerformanceChart"

const USER_ID = "9c1f6b2e-1a3d-4e2f-8b3a-2f6a9d0c1e11"

const user: User = {
  id: USER_ID,
  name: "Jane Advertiser",
  username: "janeadvertiser",
  email: "jane@example.com",
  phone: null,
  email_verified_at: "2026-01-01T00:00:00Z",
  email_verification_required: false,
  two_factor_enabled: false,
  currency_code: "NGN",
  last_login_at: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
}

const wallet = {
  id: "wallet-uuid",
  currency_code: "NGN",
  available_balance_cents: 125000,
  reserved_balance_cents: 30000,
  lifetime_funded_cents: 500000,
  lifetime_spent_cents: 345000,
  is_frozen: false,
}

const campaign = {
  id: "c9f1e2a3-0000-4a1b-8c2d-1234567890ab",
  name: "Spring IG Follow Push",
  description: null,
  status: "active" as const,
  campaign_type: {
    id: "type-1",
    slug: "instagram_follow",
    platform_id: "platform-1",
    platform: { id: "platform-1", name: "Instagram", slug: "instagram", icon: null, sort_order: 1, is_enabled: true },
    action: "follow",
  },
  user_id: USER_ID,
  target_units: 1000,
  completed_units: 240,
  unit_price_cents: 15,
  budget_cents: 15000,
  spent_cents: 3600,
  fields: {},
  starts_at: null,
  ends_at: null,
  approved_at: null,
  cancelled_at: null,
  assets: [],
  created_at: "2026-07-30T09:00:00Z",
  updated_at: "2026-08-05T12:00:00Z",
}

const walletTransaction = {
  id: "tx-1",
  type: "funding" as const,
  balance_type: "available" as const,
  direction: "credit" as const,
  amount_cents: 98000,
  balance_after: 125000,
  event_reference: "funding:abc",
  campaign_id: null,
  notes: null,
  created_at: "2026-08-05T14:00:00Z",
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

function renderWithProviders(node: React.ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>,
  )
}

describe("dashboard widgets", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    setAuthToken("1|abc")
    useAuthStore.setState({ user, isAuthenticated: true, isInitializing: false })
  })

  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
    setAuthToken(null)
    useAuthStore.setState({ user: null, isAuthenticated: false, isInitializing: true })
  })

  it("WalletSummaryCard shows the real balance and greets the real user", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/campaigns")) return Promise.resolve(jsonResponse({ data: [campaign] }))
      if (url.includes("/wallet")) return Promise.resolve(jsonResponse({ data: wallet }))
      return Promise.resolve(jsonResponse({ data: [] }))
    })

    renderWithProviders(<WalletSummaryCard />)

    expect(await screen.findByText("₦1,250.00")).toBeInTheDocument()
    expect(screen.getByText("Jane Advertiser")).toBeInTheDocument()
    expect(await screen.findByText(/1 active campaigns/i)).toBeInTheDocument()
  })

  it("RecentCampaignsTable renders a real campaign row", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/campaigns")) return Promise.resolve(jsonResponse({ data: [campaign] }))
      return Promise.resolve(jsonResponse({ data: [] }))
    })

    renderWithProviders(<RecentCampaignsTable />)

    expect(await screen.findByText("Spring IG Follow Push")).toBeInTheDocument()
    expect(screen.getByText("Active")).toBeInTheDocument()
    expect(screen.getByText(/240\/1\.0K/)).toBeInTheDocument()
  })

  it("RecentCampaignsTable shows an empty state with no campaigns", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/campaigns")) return Promise.resolve(jsonResponse({ data: [] }))
      return Promise.resolve(jsonResponse({ data: [] }))
    })

    renderWithProviders(<RecentCampaignsTable />)

    expect(await screen.findByText(/no campaigns yet/i)).toBeInTheDocument()
  })

  it("RecentTransactions renders a real credit transaction", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/wallet/transactions")) return Promise.resolve(jsonResponse({ data: [walletTransaction] }))
      return Promise.resolve(jsonResponse({ data: [] }))
    })

    renderWithProviders(<RecentTransactions />)

    expect(await screen.findByText("Funding")).toBeInTheDocument()
    expect(screen.getByText("+₦980.00")).toBeInTheDocument()
  })

  it("CampaignPerformanceChart totals the account-wide stats series", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/campaign-stats")) {
        return Promise.resolve(
          jsonResponse({
            data: {
              series: [
                { id: 1, user_id: 1, date: "2026-08-01", units_completed: 100, amount_spent_cents: 5000, created_at: "", updated_at: "" },
              ],
              today: { label: "today_partial", completed_units: 10, spend_cents: 500 },
            },
          }),
        )
      }
      return Promise.resolve(jsonResponse({ data: [] }))
    })

    renderWithProviders(<CampaignPerformanceChart />)

    expect(await screen.findByText("110")).toBeInTheDocument()
    expect(screen.getByText("₦55.00")).toBeInTheDocument()
  })
})
