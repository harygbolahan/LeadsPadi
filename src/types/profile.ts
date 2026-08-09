// See CampaignHQBackend/docs/frontend-integration/user/profile.md and user/auth.md
// (sessions + two-factor live under /auth but are self-service profile/security
// concerns from the frontend's point of view, so their types live here too).

export interface UpdateProfilePayload {
  name?: string
  email?: string
  phone?: string | null
}

export interface ChangePasswordPayload {
  current_password: string
  password: string
  password_confirmation: string
}

export interface NotificationPreference {
  notification_type: string
  channel_code: string
  is_enabled: boolean
  source: "user" | "default"
}

export interface UpdateNotificationPreferencesPayload {
  preferences: Array<{ notification_type: string; channel_code: string; is_enabled: boolean }>
}

// Human-readable labels for the seeded notification types/channels — see
// profile.md's "Field notes". Unrecognized types/channels still render, just
// with their raw key as a fallback label.
export const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  "campaign.approved": "Campaign approved",
  "campaign.rejected": "Campaign rejected",
  "campaign.sync_failed": "Campaign sync failed",
  "campaign.completed": "Campaign completed",
  "wallet.funded": "Wallet funded",
  "wallet.low_balance": "Low wallet balance",
  "wallet.withdrawal_approved": "Withdrawal approved",
  "wallet.withdrawal_rejected": "Withdrawal rejected",
  "invoice.issued": "Invoice issued",
  "invoice.overdue": "Invoice overdue",
  "support.ticket_reply": "Support ticket reply",
}

export const NOTIFICATION_CHANNEL_LABELS: Record<string, string> = {
  database: "In-app",
  email: "Email",
  sms: "SMS",
  push: "Push",
}

export interface Session {
  id: number
  name: string
  last_used_at: string | null
  expires_at: string | null
  current: boolean
}

export interface ApiKey {
  id: number
  name: string
  last_used_at: string | null
  created_at: string
}

export interface CreatedApiKey extends ApiKey {
  key: string
}

export interface TwoFactorSetup {
  secret: string
  qr_code_url: string
  recovery_codes: string[]
}
