import type { Campaign, Transaction, Notification, DailyMetric, CampaignStatusBreakdown, PlatformBreakdown, Wallet } from "@/types"

// ─── Wallet ────────────────────────────────────────────────────────────────────
export const mockWallet: Wallet = {
  id: 1,
  user_id: 1,
  available_balance: 50000.00,
  escrow_balance: 15000.00,
  total_spent: 120000.00,
  currency: "NGN",
}

// ─── Campaigns ─────────────────────────────────────────────────────────────────
export const mockCampaigns: Campaign[] = [
  {
    id: 1, user_id: 1, title: "Twitter Follower Boost Q3", platform: "twitter",
    category: "Followers", service: "Twitter Followers - HQ", target_url: "https://twitter.com/mybrand",
    quantity: 5000, quantity_completed: 3847, reward_per_worker: 15.00, total_budget: 82500,
    platform_fee: 7500, escrow_locked: 82500, status: "running",
    target_countries: ["NG", "US", "GB"], start_date: "2026-07-20",
    created_at: "2026-07-20T08:00:00Z", updated_at: "2026-08-05T10:30:00Z",
    terms_agreed: true,
  },
  {
    id: 2, user_id: 1, title: "YouTube Channel Growth", platform: "youtube",
    category: "Subscribers", service: "YouTube Subscribers - Premium", target_url: "https://youtube.com/@mybrand",
    quantity: 1000, quantity_completed: 1000, reward_per_worker: 30.00, total_budget: 33000,
    platform_fee: 3000, escrow_locked: 0, status: "completed",
    target_countries: [], start_date: "2026-07-01",
    created_at: "2026-07-01T09:00:00Z", updated_at: "2026-08-01T15:00:00Z",
    terms_agreed: true,
  },
  {
    id: 3, user_id: 1, title: "Instagram Engagement Drive", platform: "instagram",
    category: "Likes", service: "Instagram Likes - Real", target_url: "https://instagram.com/p/abc123",
    quantity: 2000, quantity_completed: 0, reward_per_worker: 10.00, total_budget: 22000,
    platform_fee: 2000, escrow_locked: 22000, status: "pending",
    target_countries: ["NG"], start_date: "2026-08-10",
    created_at: "2026-08-05T14:00:00Z", updated_at: "2026-08-05T14:00:00Z",
    terms_agreed: true,
  },
  {
    id: 4, user_id: 1, title: "TikTok Video Views Campaign", platform: "tiktok",
    category: "Video Views", service: "TikTok Views - Fast", target_url: "https://tiktok.com/@brand/video/123",
    quantity: 10000, quantity_completed: 0, reward_per_worker: 5.00, total_budget: 55000,
    platform_fee: 5000, escrow_locked: 0, status: "draft",
    target_countries: [], created_at: "2026-08-04T10:00:00Z", updated_at: "2026-08-04T11:00:00Z",
    terms_agreed: false,
  },
  {
    id: 5, user_id: 1, title: "Telegram Channel Members", platform: "telegram",
    category: "Channel Members", service: "Telegram Members - Real", target_url: "https://t.me/mybrand",
    quantity: 500, quantity_completed: 380, reward_per_worker: 20.00, total_budget: 11000,
    platform_fee: 1000, escrow_locked: 11000, status: "running",
    target_countries: [], start_date: "2026-08-01",
    created_at: "2026-08-01T12:00:00Z", updated_at: "2026-08-05T09:00:00Z",
    terms_agreed: true,
  },
  {
    id: 6, user_id: 1, title: "Twitter Retweet Amplification", platform: "twitter",
    category: "Retweets", service: "Twitter Retweets", target_url: "https://twitter.com/mybrand/status/123",
    quantity: 300, quantity_completed: 300, reward_per_worker: 15.00, total_budget: 4950,
    platform_fee: 450, escrow_locked: 0, status: "completed",
    target_countries: [], created_at: "2026-07-15T08:00:00Z", updated_at: "2026-07-25T08:00:00Z",
    terms_agreed: true,
  },
]

// ─── Transactions ──────────────────────────────────────────────────────────────
export const mockTransactions: Transaction[] = [
  {
    id: 1, wallet_id: 1, type: "deposit", amount: 50000, balance_after: 50000.00,
    description: "Wallet Top-Up via Paystack", reference: "pay_3N1kEZKZ2eZvKYlo2RW1", created_at: "2026-08-05T08:00:00Z",
  },
  {
    id: 2, wallet_id: 1, type: "escrow_lock", amount: -22000, balance_after: 28000.00,
    description: "Escrow locked for Campaign #3 — Instagram Engagement Drive",
    campaign_id: 3, created_at: "2026-08-05T14:00:00Z",
  },
  {
    id: 3, wallet_id: 1, type: "refund", amount: 4500, balance_after: 32500.00,
    description: "Partial refund — Campaign #2 YouTube unspent escrow",
    campaign_id: 2, created_at: "2026-08-01T15:00:00Z",
  },
  {
    id: 4, wallet_id: 1, type: "deposit", amount: 25000, balance_after: 28000.00,
    description: "Wallet Top-Up via Flutterwave", reference: "pay_FLW_abc123", created_at: "2026-07-28T10:00:00Z",
  },
  {
    id: 5, wallet_id: 1, type: "debit", amount: -33000, balance_after: 17000.00,
    description: "Campaign #2 — YouTube Channel Growth completed",
    campaign_id: 2, created_at: "2026-07-01T09:00:00Z",
  },
]

// ─── Notifications ─────────────────────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  {
    id: 1, type: "success", title: "Campaign completed!", is_read: false,
    message: "Your YouTube Channel Growth campaign has been successfully completed. 1,000 subscribers delivered.",
    action_url: "/campaigns/2", created_at: "2026-08-01T15:00:00Z",
  },
  {
    id: 2, type: "info", title: "Campaign approved", is_read: false,
    message: "Your Instagram Engagement Drive campaign has been approved and is now running.",
    action_url: "/campaigns/3", created_at: "2026-08-05T14:30:00Z",
  },
  {
    id: 3, type: "warning", title: "Low wallet balance", is_read: true,
    message: "Your wallet balance is getting low. Top up to avoid campaign interruptions.",
    action_url: "/wallet", created_at: "2026-07-30T10:00:00Z",
  },
]

// ─── Daily Metrics (30 days) ───────────────────────────────────────────────────
export const mockDailyMetrics: DailyMetric[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date("2026-07-07")
  date.setDate(date.getDate() + i)
  const base = Math.random()
  return {
    date: date.toISOString().split("T")[0],
    engagements: Math.floor(800 + base * 2200),
    spend: parseFloat((5000 + base * 25000).toFixed(2)),
    campaigns: Math.floor(1 + base * 3),
  }
})

// ─── Status Breakdown ──────────────────────────────────────────────────────────
export const mockStatusBreakdown: CampaignStatusBreakdown[] = [
  { status: "running", count: 2 },
  { status: "pending", count: 1 },
  { status: "completed", count: 2 },
  { status: "draft", count: 1 },
]

// ─── Platform Breakdown ────────────────────────────────────────────────────────
export const mockPlatformBreakdown: PlatformBreakdown[] = [
  { platform: "Twitter", count: 2, spend: 87450 },
  { platform: "YouTube", count: 1, spend: 33000 },
  { platform: "Instagram", count: 1, spend: 22000 },
  { platform: "TikTok", count: 1, spend: 0 },
  { platform: "Telegram", count: 1, spend: 11000 },
]

// ─── Activity Timeline ─────────────────────────────────────────────────────────
export const mockActivity = [
  {
    id: 1, type: "campaign_milestone", icon: "Zap", color: "text-info",
    message: "Campaign #1 reached 75% fulfillment (3,847 / 5,000)",
    time: "2026-08-05T10:30:00Z",
  },
  {
    id: 2, type: "campaign_approved", icon: "CheckCircle", color: "text-success",
    message: "Campaign #3 Instagram Engagement Drive was approved",
    time: "2026-08-05T14:30:00Z",
  },
  {
    id: 3, type: "deposit", icon: "Wallet", color: "text-brand",
    message: "Wallet topped up with ₦50,000.00",
    time: "2026-08-05T08:00:00Z",
  },
  {
    id: 4, type: "campaign_completed", icon: "Trophy", color: "text-success",
    message: "Campaign #2 YouTube Channel Growth completed — 1,000 subscribers delivered",
    time: "2026-08-01T15:00:00Z",
  },
  {
    id: 5, type: "campaign_created", icon: "Plus", color: "text-muted-foreground",
    message: "Draft campaign #4 TikTok Video Views saved",
    time: "2026-08-04T10:00:00Z",
  },
]
