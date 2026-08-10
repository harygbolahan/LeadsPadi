export interface Wallet {
  id: string
  currency_code: string
  available_balance_cents: number
  reserved_balance_cents: number
  lifetime_funded_cents: number
  lifetime_spent_cents: number
  is_frozen: boolean
}

export type WalletTransactionType =
  | "funding"
  | "platform_fee"
  | "tax"
  | "reservation"
  | "spend"
  | "release"
  | "correction"
  | "manual_adjustment"
  | "withdrawal"
  | "refund"
  | "coupon_credit"

export interface WalletTransaction {
  id: string
  type: WalletTransactionType
  balance_type: "available" | "reserved"
  direction: "credit" | "debit"
  amount_cents: number
  balance_after: number
  event_reference: string | null
  campaign_id: string | null
  notes: null
  created_at: string
}

// event_reference is formatted "<kind>:<uuid>" (e.g. "funding:5b1a2c3d-...") — see
// wallet-billing.md. Used to recover a funding's UUID for a refund-request action
// from a ledger row, since WalletTransaction itself has no funding id field.
export function fundingIdFromEventReference(eventReference: string | null): string | null {
  if (!eventReference?.startsWith("funding:")) return null
  return eventReference.slice("funding:".length)
}

export interface PaymentProvider {
  code: string
  display_name: string
  logo_url: string | null
  min_amount_cents: number | null
  max_amount_cents: number | null
}

export type CouponType = "percentage_bonus" | "fixed_bonus" | "percentage_discount"

export interface CouponValidation {
  valid: boolean
  type: CouponType | null
  value: number | null
  error: string | null
}

export type FeeTriggerEvent = "wallet_funding" | "campaign_spend" | "campaign_launch"
export type FeeRateType = "percentage" | "flat"

export interface FeeComponent {
  code: string
  display_name: string
  trigger_event: FeeTriggerEvent
  rate_type: FeeRateType
  rate_value: string
  is_enabled: boolean
  created_at: string
  updated_at: string
}

export interface FundWalletPayload {
  provider_code: string
  amount_cents: number
  coupon_code?: string
}

export interface FundWalletResponse {
  funding_id: string
  checkout_url: string | null
  status: "pending"
}

// A permanent bank account tied to the wallet, funded by direct transfers of
// any amount at any time — auto-credited via webhook, unlike the amount+provider
// flow above. See FundWalletPayload/fund() for the checkout-style providers.
// An advertiser can hold several of these per provider, one per bank — see
// DedicatedAccountBank for the admin-enabled picker list.
export interface DedicatedAccount {
  uuid: string
  provider_code: string
  bank_code: string
  account_number: string
  bank_name: string
  account_name: string
}

// One entry in the admin-controlled bank picker for generating a new
// DedicatedAccount — `already_generated` hides/greys it out once the user has one.
export interface DedicatedAccountBank {
  code: string
  label: string
  already_generated: boolean
}

export type WithdrawalStatus = "pending" | "approved" | "rejected" | "paid"

export interface WithdrawalRequest {
  id: number
  uuid: string
  wallet_id: number
  requested_by_user_id: number
  amount_cents: number
  destination_details: Record<string, string>
  status: WithdrawalStatus
  reviewed_by_admin_user_id: number | null
  rejected_reason: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface CreateWithdrawalPayload {
  amount_cents: number
  destination_details: Record<string, string>
}

export const WITHDRAWAL_STATUS_META: Record<WithdrawalStatus, { label: string; color: string; bg: string }> = {
  pending: { label: "Pending", color: "text-warning", bg: "bg-warning/10" },
  approved: { label: "Approved", color: "text-info", bg: "bg-info/10" },
  rejected: { label: "Rejected", color: "text-destructive", bg: "bg-destructive/10" },
  paid: { label: "Paid", color: "text-success", bg: "bg-success/10" },
}

export type RefundStatus = "none" | "partial" | "full"

export interface WalletFunding {
  id: number
  uuid: string
  wallet_id: number
  payment_provider_code: string
  initiated_by_user_id: number
  gross_amount_cents: number
  fee_amount_cents: number
  net_amount_cents: number
  coupon_id: number | null
  status: string
  provider_reference: string | null
  failure_reason: string | null
  refunded_amount_cents: number
  refund_status: RefundStatus
  completed_at: string | null
  created_at: string
  updated_at: string
}

export type InvoiceStatus = "draft" | "issued" | "paid" | "overdue" | "void"

export interface InvoiceLineItem {
  id: number
  invoice_id: number
  campaign_id: string | null
  description: string
  quantity: number
  unit_price_cents: number
  amount_cents: number
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: number
  uuid: string
  user_id: number
  status: InvoiceStatus
  currency_code: string
  subtotal_cents: number
  fee_cents: number
  total_cents: number
  issued_at: string
  due_at: string
  paid_at: string | null
  pdf_path: string | null
  created_at: string
  updated_at: string
  line_items?: InvoiceLineItem[]
}

export const INVOICE_STATUS_META: Record<InvoiceStatus, { label: string; color: string; bg: string }> = {
  draft: { label: "Draft", color: "text-muted-foreground", bg: "bg-muted" },
  issued: { label: "Issued", color: "text-info", bg: "bg-info/10" },
  paid: { label: "Paid", color: "text-success", bg: "bg-success/10" },
  overdue: { label: "Overdue", color: "text-destructive", bg: "bg-destructive/10" },
  void: { label: "Void", color: "text-muted-foreground", bg: "bg-muted" },
}

export interface FinancialStatementEntry {
  id: string
  uuid: string
  wallet_id: number
  event_reference: string | null
  type: WalletTransactionType
  balance_type: "available" | "reserved"
  direction: "credit" | "debit"
  amount_cents: number
  campaign_id: string | null
  reason: string | null
  balance_after_cents: number
  created_at: string
}

export interface FinancialStatementSummary {
  total_funded_cents: number
  total_spent_cents: number
  total_fee_cents: number
  total_tax_cents: number
  total_withdrawn_cents: number
  total_refunded_cents: number
}

export interface FinancialStatement {
  series: FinancialStatementEntry[]
  summary: FinancialStatementSummary
}
