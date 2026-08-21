export interface ReferralProgramBonus {
  enabled: boolean
  type: "flat" | "percentage"
  value: number
}

export interface ReferralSummary {
  referral_code: string | null
  referred_count: number
  pending_commission_cents: number
  lifetime_paid_commission_cents: number
  program: {
    enabled: boolean
    first_funding_bonus: ReferralProgramBonus
    recurring_commission: ReferralProgramBonus
  }
}

export interface ReferralCommission {
  id: string
  source_type: "first_funding" | "recurring_funding"
  amount_cents: number
  status: "pending" | "claimed" | "paid"
  referred_user: { name: string; username: string } | null
  created_at: string
}

export interface ReferralPayoutRequest {
  id: string
  amount_cents: number
  status: "pending" | "approved" | "rejected"
  rejected_reason: string | null
  resolved_at: string | null
  created_at: string
}
