import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"
import type {
  CouponValidation,
  CreateWithdrawalPayload,
  DedicatedAccount,
  DedicatedAccountBank,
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

export function useWallet(enabled = true) {
  return useQuery({
    queryKey: queryKeys.wallet.detail,
    queryFn: () => apiClient.get<ApiEnvelope<Wallet>>("/wallet").then((res) => res.data),
    enabled,
  })
}

interface WalletTransactionsParams {
  per_page?: number
  type?: WalletTransaction["type"]
}

export function useWalletTransactions(params: WalletTransactionsParams = {}) {
  return useQuery({
    queryKey: queryKeys.wallet.transactionsFlat(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.type) search.set("type", params.type)
      const query = search.toString()
      return apiClient
        .get<ApiListEnvelope<WalletTransaction>>(`/wallet/transactions${query ? `?${query}` : ""}`)
        .then((res) => res.data)
    },
  })
}

interface WalletTransactionsListParams extends WalletTransactionsParams {
  cursor?: string
}

// Cursor-paginated variant that keeps `links`, for the full ledger page's
// pagination controls (see useCampaignsList for the analogous pattern).
export function useWalletTransactionsList(params: WalletTransactionsListParams = {}) {
  return useQuery({
    queryKey: queryKeys.wallet.transactions(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.type) search.set("type", params.type)
      if (params.cursor) search.set("cursor", params.cursor)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<WalletTransaction>>(`/wallet/transactions${query ? `?${query}` : ""}`)
    },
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

// The admin-enabled banks available to generate a dedicated account for,
// each flagged with whether the user already has one.
export function useDedicatedAccountBanks(providerCode: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.wallet.dedicatedAccountBanks(providerCode),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<DedicatedAccountBank[]>>(`/wallet/dedicated-account-banks/${providerCode}`)
        .then((res) => res.data),
    enabled: enabled && !!providerCode,
  })
}

// All of the user's already-generated dedicated accounts for a provider —
// they may hold several, one per admin-enabled bank.
export function useDedicatedAccounts(providerCode: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.wallet.dedicatedAccounts(providerCode),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<DedicatedAccount[]>>(`/wallet/dedicated-accounts/${providerCode}`)
        .then((res) => res.data),
    enabled: enabled && !!providerCode,
  })
}

// Generates (or fetches, idempotently) the dedicated account for one bank.
export function useGenerateDedicatedAccount(providerCode: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (bankCode: string) =>
      apiClient
        .post<ApiEnvelope<DedicatedAccount>>(`/wallet/dedicated-account/${providerCode}`, { bank_code: bankCode })
        .then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.dedicatedAccounts(providerCode) })
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.dedicatedAccountBanks(providerCode) })
      toast.add({ title: "Dedicated account generated", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to generate dedicated account", description: getErrorMessage(error), type: "error" })
    },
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

function useInvalidateWallet() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.wallet.detail })
    queryClient.invalidateQueries({ queryKey: ["wallet", "transactions"] })
  }
}

// Funding never completes synchronously (see wallet-billing.md — confirmation
// happens later via webhook), so a fresh Idempotency-Key per submit is the
// right call: this isn't a retry of a prior in-flight request.
export function useFundWallet() {
  const invalidate = useInvalidateWallet()
  return useMutation({
    mutationFn: (payload: FundWalletPayload) =>
      apiClient
        .post<ApiEnvelope<FundWalletResponse>>("/wallet/fund", payload, {
          idempotencyKey: crypto.randomUUID(),
        })
        .then((res) => res.data),
    onSuccess: () => {
      invalidate()
      toast.add({ title: "Funding request submitted", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to fund wallet", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useSubmitBankTransferProof() {
  return useMutation({
    mutationFn: ({ fundingId, reference }: { fundingId: string; reference: string }) =>
      apiClient
        .post<ApiEnvelope<{ funding_id: string; status: string }>>(
          `/wallet/fund/bank-transfer/${fundingId}/proof`,
          { reference },
        )
        .then((res) => res.data),
    onSuccess: () => {
      toast.add({ title: "Payment proof submitted", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to submit payment proof", description: getErrorMessage(error), type: "error" })
    },
  })
}

interface WithdrawalsParams {
  per_page?: number
  cursor?: string
}

export function useWithdrawals(params: WithdrawalsParams = {}) {
  return useQuery({
    queryKey: queryKeys.wallet.withdrawals(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.cursor) search.set("cursor", params.cursor)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<WithdrawalRequest>>(`/wallet/withdrawals${query ? `?${query}` : ""}`)
    },
  })
}

export function useRequestWithdrawal() {
  const invalidate = useInvalidateWallet()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateWithdrawalPayload) =>
      apiClient
        .post<ApiEnvelope<WithdrawalRequest>>("/wallet/withdrawals", payload)
        .then((res) => res.data),
    onSuccess: () => {
      invalidate()
      queryClient.invalidateQueries({ queryKey: ["wallet", "withdrawals"] })
      toast.add({ title: "Withdrawal requested", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to request withdrawal", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useRequestRefund() {
  const invalidate = useInvalidateWallet()
  return useMutation({
    mutationFn: ({ fundingId, amountCents }: { fundingId: string; amountCents: number }) =>
      apiClient
        .post<ApiEnvelope<WalletFunding>>(
          `/wallet/fundings/${fundingId}/refund-request`,
          { amount_cents: amountCents },
        )
        .then((res) => res.data),
    onSuccess: () => {
      invalidate()
      toast.add({ title: "Refund requested", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to request refund", description: getErrorMessage(error), type: "error" })
    },
  })
}

interface InvoicesParams {
  status?: Invoice["status"]
  per_page?: number
  cursor?: string
}

export function useInvoices(enabled: boolean, params: InvoicesParams = {}) {
  return useQuery({
    queryKey: queryKeys.wallet.invoices(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.status) search.set("status", params.status)
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.cursor) search.set("cursor", params.cursor)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<Invoice>>(`/invoices${query ? `?${query}` : ""}`)
    },
    enabled,
  })
}

export function useInvoice(invoiceId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.wallet.invoice(invoiceId ?? ""),
    queryFn: () => apiClient.get<ApiEnvelope<Invoice>>(`/invoices/${invoiceId}`).then((res) => res.data),
    enabled: !!invoiceId,
  })
}

export function usePayInvoice() {
  const invalidate = useInvalidateWallet()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (invoiceId: string) =>
      apiClient.post<ApiEnvelope<Invoice>>(`/invoices/${invoiceId}/pay`).then((res) => res.data),
    onSuccess: () => {
      invalidate()
      queryClient.invalidateQueries({ queryKey: ["wallet", "invoices"] })
      toast.add({ title: "Invoice paid successfully", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to pay invoice", description: getErrorMessage(error), type: "error" })
    },
  })
}

// Streams the pre-rendered PDF as a blob and triggers a browser download —
// there's no public URL to link to directly (see wallet-billing.md).
export function useDownloadInvoicePdf() {
  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const { blob, filename } = await apiClient.getBlob(`/invoices/${invoiceId}/pdf`)
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = filename ?? `invoice-${invoiceId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    },
    onError: (error) => {
      toast.add({ title: "Failed to download invoice", description: getErrorMessage(error), type: "error" })
    },
  })
}

// Statement date range is capped at 366 days server-side (an unstructured 500
// beyond that, see wallet-billing.md) — enforce the cap client-side too.
export function useFinancialStatement(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.wallet.statement(from, to),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<FinancialStatement>>(`/reports/statement?from=${from}&to=${to}`)
        .then((res) => res.data),
    enabled: !!from && !!to,
  })
}
