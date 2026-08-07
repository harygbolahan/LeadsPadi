// See CampaignHQBackend/docs/frontend-integration/user/notifications.md

export interface AppNotification {
  id: string
  type: string
  message: string
  data: Record<string, unknown>
  is_read: boolean
  read_at: string | null
  created_at: string
}

export type NotificationVariant = "success" | "warning" | "error" | "info"

// `type` is a backend-admin-configurable dotted key (see NotificationTypeChannelDefault),
// not a closed enum — this is a best-effort classification for the icon/color shown per
// notification, matching against known-as-of-now event types with a safe "info" fallback.
const WARNING_TYPES = new Set(["wallet.low_balance", "invoice.overdue"])
const ERROR_TYPES = new Set(["campaign.rejected", "campaign.sync_failed", "wallet.withdrawal_rejected"])
const SUCCESS_TYPES = new Set(["campaign.approved", "campaign.completed", "wallet.funded", "wallet.withdrawal_approved"])

export function getNotificationVariant(type: string): NotificationVariant {
  if (ERROR_TYPES.has(type)) return "error"
  if (WARNING_TYPES.has(type)) return "warning"
  if (SUCCESS_TYPES.has(type)) return "success"
  return "info"
}
