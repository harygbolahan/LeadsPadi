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

const ORG_ID = "3b2e9f10-7a4c-4d1b-9e2a-6c8f1a0b2d33"

const user: User = {
  id: "9c1f6b2e-1a3d-4e2f-8b3a-2f6a9d0c1e11",
  name: "Jane Advertiser",
  email: "jane@example.com",
  phone: null,
  email_verified_at: "2026-01-01T00:00:00Z",
  two_factor_enabled: false,
  current_organization_id: ORG_ID,
  last_login_at: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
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
  campaign_type: { id: "type-1", slug: "instagram_follow", platform: "instagram", action: "follow" },
  organization_id: ORG_ID,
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
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderWithProviders(<WalletSummaryCard />)

    expect(await screen.findByText("₦1,250.00")).toBeInTheDocument()
    expect(screen.getByText("Jane Advertiser")).toBeInTheDocument()
    expect(await screen.findByText(/1 active campaigns/i)).toBeInTheDocument()
  })

  it("RecentCampaignsTable renders a real campaign row", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/campaigns")) return Promise.resolve(jsonResponse({ data: [campaign] }))
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderWithProviders(<RecentCampaignsTable />)

    expect(await screen.findByText("Spring IG Follow Push")).toBeInTheDocument()
    expect(screen.getByText("Active")).toBeInTheDocument()
    expect(screen.getByText(/240\/1\.0K/)).toBeInTheDocument()
  })

  it("RecentCampaignsTable shows an empty state with no campaigns", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/campaigns")) return Promise.resolve(jsonResponse({ data: [] }))
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderWithProviders(<RecentCampaignsTable />)

    expect(await screen.findByText(/no campaigns yet/i)).toBeInTheDocument()
  })

  it("RecentTransactions renders a real credit transaction", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/wallet/transactions")) return Promise.resolve(jsonResponse({ data: [walletTransaction] }))
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderWithProviders(<RecentTransactions />)

    expect(await screen.findByText("Funding")).toBeInTheDocument()
    expect(screen.getByText("+₦980.00")).toBeInTheDocument()
  })

  it("CampaignPerformanceChart totals the org stats series", async () => {
    fetchMock.mockImplementation((url: string) => {
      if (url.includes("/stats")) {
        return Promise.resolve(
          jsonResponse({
            data: {
              series: [
                { id: 1, organization_id: 1, date: "2026-08-01", units_completed: 100, amount_spent_cents: 5000, created_at: "", updated_at: "" },
              ],
              today: { label: "today_partial", completed_units: 10, spend_cents: 500 },
            },
          }),
        )
      }
      return Promise.resolve(jsonResponse({ data: organization }))
    })

    renderWithProviders(<CampaignPerformanceChart />)

    expect(await screen.findByText("110")).toBeInTheDocument()
    expect(screen.getByText("₦55.00")).toBeInTheDocument()
  })
})
