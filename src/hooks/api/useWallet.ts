import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/apiClient"
import type {
  CouponValidation,
  CreateWithdrawalPayload,
  FeeComponent,
  FinancialStatement,
  FundWalletPayload,
  FundWalletResponse,
  Invoice,
  PaymentProvider,
  Wallet,
  WalletFunding,
  WalletTransaction,
  WithdrawalRequest,
} from "@/types/wallet"
import { queryKeys } from "./queryKeys"

export function useWallet(organizationId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.wallet.detail(organizationId ?? ""),
    queryFn: () =>
      apiClient.get<ApiEnvelope<Wallet>>(`/organizations/${organizationId}/wallet`).then((res) => res.data),
    enabled: !!organizationId,
  })
}

interface WalletTransactionsParams {
  per_page?: number
  type?: WalletTransaction["type"]
}

export function useWalletTransactions(
  organizationId: string | null | undefined,
  params: WalletTransactionsParams = {},
) {
  return useQuery({
    queryKey: queryKeys.wallet.transactionsFlat(organizationId ?? "", params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.type) search.set("type", params.type)
      const query = search.toString()
      return apiClient
        .get<ApiListEnvelope<WalletTransaction>>(
          `/organizations/${organizationId}/wallet/transactions${query ? `?${query}` : ""}`,
        )
        .then((res) => res.data)
    },
    enabled: !!organizationId,
  })
}

interface WalletTransactionsListParams extends WalletTransactionsParams {
  cursor?: string
}

// Cursor-paginated variant that keeps `links`, for the full ledger page's
// pagination controls (see useCampaignsList for the analogous pattern).
export function useWalletTransactionsList(
  organizationId: string | null | undefined,
  params: WalletTransactionsListParams = {},
) {
  return useQuery({
    queryKey: queryKeys.wallet.transactions(organizationId ?? "", params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.type) search.set("type", params.type)
      if (params.cursor) search.set("cursor", params.cursor)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<WalletTransaction>>(
        `/organizations/${organizationId}/wallet/transactions${query ? `?${query}` : ""}`,
      )
    },
    enabled: !!organizationId,
  })
}

export function cursorFromUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    return new URL(url).searchParams.get("cursor")
  } catch {
    return null
  }
}

export function usePaymentProviders() {
  return useQuery({
    queryKey: queryKeys.paymentProviders,
    queryFn: () => apiClient.get<ApiEnvelope<PaymentProvider[]>>("/payment-providers").then((res) => res.data),
  })
}

export function useFeeComponents() {
  return useQuery({
    queryKey: queryKeys.feeComponents,
    queryFn: () =>
      apiClient.get<ApiEnvelope<FeeComponent[]>>("/platform-fee-components").then((res) => res.data),
  })
}

// Safe to call repeatedly (non-binding preview, never throws for an invalid
// code) — caller is expected to debounce keystrokes before enabling this.
export function useValidateCoupon(code: string, amountCents: number, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.coupon(code, amountCents),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<CouponValidation>>(
          `/coupons/validate?code=${encodeURIComponent(code)}&amount_cents=${amountCents}`,
        )
        .then((res) => res.data),
    enabled: enabled && !!code.trim() && amountCents > 0,
    staleTime: 0,
  })
}

function useInvalidateWallet(organizationId: string) {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.wallet.detail(organizationId) })
    queryClient.invalidateQueries({ queryKey: ["wallet", organizationId, "transactions"] })
  }
}

// Funding never completes synchronously (see wallet-billing.md — confirmation
// happens later via webhook), so a fresh Idempotency-Key per submit is the
// right call: this isn't a retry of a prior in-flight request.
export function useFundWallet(organizationId: string) {
  const invalidate = useInvalidateWallet(organizationId)
  return useMutation({
    mutationFn: (payload: FundWalletPayload) =>
      apiClient
        .post<ApiEnvelope<FundWalletResponse>>(`/organizations/${organizationId}/wallet/fund`, payload, {
          idempotencyKey: crypto.randomUUID(),
        })
        .then((res) => res.data),
    onSuccess: () => invalidate(),
  })
}

export function useSubmitBankTransferProof(organizationId: string) {
  return useMutation({
    mutationFn: ({ fundingId, reference }: { fundingId: string; reference: string }) =>
      apiClient
        .post<ApiEnvelope<{ funding_id: string; status: string }>>(
          `/organizations/${organizationId}/wallet/fund/bank-transfer/${fundingId}/proof`,
          { reference },
        )
        .then((res) => res.data),
  })
}

interface WithdrawalsParams {
  per_page?: number
  cursor?: string
}

export function useWithdrawals(organizationId: string | null | undefined, params: WithdrawalsParams = {}) {
  return useQuery({
    queryKey: queryKeys.wallet.withdrawals(organizationId ?? "", params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.cursor) search.set("cursor", params.cursor)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<WithdrawalRequest>>(
        `/organizations/${organizationId}/wallet/withdrawals${query ? `?${query}` : ""}`,
      )
    },
    enabled: !!organizationId,
  })
}

export function useRequestWithdrawal(organizationId: string) {
  const invalidate = useInvalidateWallet(organizationId)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateWithdrawalPayload) =>
      apiClient
        .post<ApiEnvelope<WithdrawalRequest>>(`/organizations/${organizationId}/wallet/withdrawals`, payload)
        .then((res) => res.data),
    onSuccess: () => {
      invalidate()
      queryClient.invalidateQueries({ queryKey: ["wallet", organizationId, "withdrawals"] })
    },
  })
}

export function useRequestRefund(organizationId: string) {
  const invalidate = useInvalidateWallet(organizationId)
  return useMutation({
    mutationFn: ({ fundingId, amountCents }: { fundingId: string; amountCents: number }) =>
      apiClient
        .post<ApiEnvelope<WalletFunding>>(
          `/organizations/${organizationId}/wallet/fundings/${fundingId}/refund-request`,
          { amount_cents: amountCents },
        )
        .then((res) => res.data),
    onSuccess: () => invalidate(),
  })
}

interface InvoicesParams {
  status?: Invoice["status"]
  per_page?: number
  cursor?: string
}

export function useInvoices(organizationId: string | null | undefined, params: InvoicesParams = {}) {
  return useQuery({
    queryKey: queryKeys.wallet.invoices(organizationId ?? "", params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.status) search.set("status", params.status)
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.cursor) search.set("cursor", params.cursor)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<Invoice>>(
        `/organizations/${organizationId}/invoices${query ? `?${query}` : ""}`,
      )
    },
    enabled: !!organizationId,
  })
}

export function useInvoice(organizationId: string | null | undefined, invoiceId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.wallet.invoice(organizationId ?? "", invoiceId ?? ""),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<Invoice>>(`/organizations/${organizationId}/invoices/${invoiceId}`)
        .then((res) => res.data),
    enabled: !!organizationId && !!invoiceId,
  })
}

export function usePayInvoice(organizationId: string) {
  const invalidate = useInvalidateWallet(organizationId)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (invoiceId: string) =>
      apiClient
        .post<ApiEnvelope<Invoice>>(`/organizations/${organizationId}/invoices/${invoiceId}/pay`)
        .then((res) => res.data),
    onSuccess: () => {
      invalidate()
      queryClient.invalidateQueries({ queryKey: ["wallet", organizationId, "invoices"] })
    },
  })
}

// Streams the pre-rendered PDF as a blob and triggers a browser download —
// there's no public URL to link to directly (see wallet-billing.md).
export function useDownloadInvoicePdf(organizationId: string) {
  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const { blob, filename } = await apiClient.getBlob(
        `/organizations/${organizationId}/invoices/${invoiceId}/pdf`,
      )
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = filename ?? `invoice-${invoiceId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    },
  })
}

// Statement date range is capped at 366 days server-side (an unstructured 500
// beyond that, see wallet-billing.md) — enforce the cap client-side too.
export function useFinancialStatement(organizationId: string | null | undefined, from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.wallet.statement(organizationId ?? "", from, to),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<FinancialStatement>>(
          `/organizations/${organizationId}/reports/statement?from=${from}&to=${to}`,
        )
        .then((res) => res.data),
    enabled: !!organizationId && !!from && !!to,
  })
}
