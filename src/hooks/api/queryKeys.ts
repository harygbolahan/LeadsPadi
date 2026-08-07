export const queryKeys = {
  health: ["health"] as const,
  auth: {
    me: ["auth", "me"] as const,
  },
  organizations: {
    detail: (id: string) => ["organizations", id] as const,
    members: (id: string) => ["organizations", id, "members"] as const,
    stats: (id: string, from: string, to: string) => ["organizations", id, "stats", from, to] as const,
  },
  wallet: {
    detail: (organizationId: string) => ["wallet", organizationId] as const,
    // "flat" (plain array, used by the Dashboard widget) and "list" (cursor
    // envelope with `links`, used by the full ledger page) must stay under
    // distinct key segments — they resolve to different-shaped data for the
    // same organizationId/params, and sharing a key lets one page's cached
    // shape leak into the other's render and crash on `.data.length`.
    transactionsFlat: (organizationId: string, params?: unknown) =>
      ["wallet", organizationId, "transactions", "flat", params] as const,
    transactions: (organizationId: string, params?: unknown) =>
      ["wallet", organizationId, "transactions", "list", params] as const,
    withdrawals: (organizationId: string, params?: unknown) =>
      ["wallet", organizationId, "withdrawals", params] as const,
    invoices: (organizationId: string, params?: unknown) =>
      ["wallet", organizationId, "invoices", params] as const,
    invoice: (organizationId: string, invoiceId: string) =>
      ["wallet", organizationId, "invoices", invoiceId] as const,
    statement: (organizationId: string, from: string, to: string) =>
      ["wallet", organizationId, "statement", from, to] as const,
  },
  paymentProviders: ["payment-providers"] as const,
  feeComponents: ["platform-fee-components"] as const,
  coupon: (code: string, amountCents: number) => ["coupons", "validate", code, amountCents] as const,
  campaigns: {
    // Same "flat" vs "list" key split as wallet.transactions above, for the
    // same reason: useCampaigns (Dashboard, plain array) and useCampaignsList
    // (cursor envelope with `links`) must never share a cache entry.
    flat: (params?: unknown) => ["campaigns", "flat", params] as const,
    list: (params?: unknown) => ["campaigns", "list", params] as const,
    detail: (id: string) => ["campaigns", id] as const,
    types: ["campaign-types"] as const,
    type: (id: string) => ["campaign-types", id] as const,
    stats: (id: string, from: string, to: string) => ["campaigns", id, "stats", from, to] as const,
  },
  supportTickets: {
    list: (organizationId: string, params?: unknown) => ["support-tickets", organizationId, params] as const,
    detail: (organizationId: string, ticketId: string) => ["support-tickets", organizationId, ticketId] as const,
  },
  notifications: {
    list: (params?: unknown) => ["notifications", "list", params] as const,
    unreadCount: ["notifications", "unread-count"] as const,
  },
}
