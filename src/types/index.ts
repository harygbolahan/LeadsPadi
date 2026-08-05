import type { CampaignStatus } from "@/lib/constants"

// ─── User ──────────────────────────────────────────────────────────────────────
export interface User {
  id: number
  name: string
  email: string
  avatar?: string
  business_name?: string
  email_verified_at?: string
  created_at: string
}

// ─── Campaign ──────────────────────────────────────────────────────────────────
export interface Campaign {
  id: number
  user_id: number
  title: string
  platform: string
  category: string
  service: string
  target_url: string
  instructions?: string
  quantity: number
  quantity_completed: number
  reward_per_worker: number
  total_budget: number
  platform_fee: number
  escrow_locked: number
  status: CampaignStatus
  target_countries?: string[]
  start_date?: string
  end_date?: string
  drip_rate?: number
  coupon_code?: string
  coupon_discount?: number
  terms_agreed: boolean
  created_at: string
  updated_at: string
}

export interface CampaignBuilderPayload {
  platform?: string
  category?: string
  service?: string
  target_url?: string
  instructions?: string
  quantity?: number
  reward_per_worker?: number
  target_countries?: string[]
  start_date?: string
  end_date?: string
  drip_rate?: number
  coupon_code?: string
  terms_agreed?: boolean
}

// ─── Wallet ────────────────────────────────────────────────────────────────────
export interface Wallet {
  id: number
  user_id: number
  available_balance: number
  escrow_balance: number
  total_spent: number
  currency: string
}

export type TransactionType = "deposit" | "debit" | "refund" | "escrow_lock" | "escrow_release"

export interface Transaction {
  id: number
  wallet_id: number
  type: TransactionType
  amount: number
  balance_after: number
  description: string
  reference?: string
  campaign_id?: number
  created_at: string
}

// ─── Analytics ─────────────────────────────────────────────────────────────────
export interface DailyMetric {
  date: string
  engagements: number
  spend: number
  campaigns: number
}

export interface CampaignStatusBreakdown {
  status: CampaignStatus
  count: number
}

export interface PlatformBreakdown {
  platform: string
  count: number
  spend: number
}

// ─── Notification ──────────────────────────────────────────────────────────────
export type NotificationType = "info" | "success" | "warning" | "error"

export interface Notification {
  id: number
  type: NotificationType
  title: string
  message: string
  is_read: boolean
  action_url?: string
  created_at: string
}
