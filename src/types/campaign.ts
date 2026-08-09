// Real backend campaign model — distinct from the legacy mock-oriented `Campaign`
// in `src/types/index.ts` (platform/category/service/unit_price), which the
// not-yet-integrated campaign list/detail/builder pages still use. See
// CampaignHQBackend/docs/frontend-integration/user/campaigns.md.

export type CampaignStatus =
  | "draft"
  | "pending_review"
  | "rejected"
  | "approved"
  | "syncing"
  | "sync_failed"
  | "active"
  | "paused"
  | "completed"
  | "cancelled"

export const CAMPAIGN_STATUS_META: Record<CampaignStatus, { label: string; color: string; bg: string }> = {
  draft: { label: "Draft", color: "text-muted-foreground", bg: "bg-muted" },
  pending_review: { label: "Pending Review", color: "text-warning", bg: "bg-warning/10" },
  rejected: { label: "Rejected", color: "text-destructive", bg: "bg-destructive/10" },
  approved: { label: "Approved", color: "text-info", bg: "bg-info/10" },
  syncing: { label: "Syncing", color: "text-info", bg: "bg-info/10" },
  sync_failed: { label: "Sync Failed", color: "text-destructive", bg: "bg-destructive/10" },
  active: { label: "Active", color: "text-info", bg: "bg-info/10" },
  paused: { label: "Paused", color: "text-warning", bg: "bg-warning/10" },
  completed: { label: "Completed", color: "text-success", bg: "bg-success/10" },
  cancelled: { label: "Cancelled", color: "text-destructive", bg: "bg-destructive/10" },
}

// Lightweight JSON-Schema-like shape the backend validator recognizes — see
// campaigns.md "Campaign types & the dynamic fields form". `format`/`description`
// are UI hints only, not enforced server-side.
export interface CampaignFieldSchema {
  type: "string" | "integer" | "number" | "boolean" | "url"
  format?: string
  description?: string
  enum?: string[]
  minLength?: number
  maxLength?: number
  pattern?: string
  minimum?: number
  maximum?: number
}

export interface CampaignFieldsSchema {
  type: "object"
  required?: string[]
  properties: Record<string, CampaignFieldSchema>
}

export interface CampaignType {
  id: string
  slug: string
  platform: string
  action: string
  display_name: string
  description: string | null
  icon: string | null
  unit_label: string
  default_unit_price_cents: number
  price_per_1000_cents: number | null
  min_unit_price_cents: number
  max_unit_price_cents: number
  required_fields_schema: CampaignFieldsSchema
  requires_asset: boolean
  is_enabled: boolean
  fulfillment_mode: "manual_review" | "auto"
  sort_order: number
}

// GET /campaign-types (grouped-by-platform list) bypasses CampaignTypeResource
// and serializes the raw Eloquent model — unlike everywhere else CampaignType
// appears, `id` here is the internal integer PK, and the UUID (the value every
// other endpoint expects as `campaign_type_id`) is in a separate `uuid` field.
// See campaigns.md's warning on this endpoint. Normalize this to the regular
// `CampaignType` shape (id = uuid) right at the fetch boundary — see
// `useCampaignTypes` in hooks/api/useCampaigns.ts.
export interface RawCampaignType {
  id: number
  uuid: string
  slug: string
  platform: string
  action: string
  display_name: string
  description: string | null
  icon: string | null
  unit_label: string
  default_unit_price_cents: number
  price_per_1000_cents: number | null
  min_unit_price_cents: number
  max_unit_price_cents: number
  required_fields_schema: CampaignFieldsSchema
  requires_asset: boolean
  is_enabled: boolean
  fulfillment_mode: "manual_review" | "auto"
  sort_order: number
}

export interface CampaignAsset {
  id: string
  original_name: string
  mime_type: string
  size_bytes: number
  url: string
  review_status: "not_required" | "pending" | "approved" | "rejected"
  reviewed_at: string | null
  created_at: string
}

export interface Campaign {
  id: string
  name: string
  description: string | null
  status: CampaignStatus
  campaign_type: CampaignType
  user_id: string
  target_units: number | null
  completed_units: number
  unit_price_cents: number | null
  budget_cents: number
  spent_cents: number
  fields: Record<string, unknown>
  starts_at: string | null
  ends_at: string | null
  approved_at: string | null
  cancelled_at: string | null
  rejection_reason?: string
  assets?: CampaignAsset[]
  created_at: string
  updated_at: string
}

// Raw daily-rollup row shape — series entries and the "today" partial use
// different key names for the same concepts (backend inconsistency, see
// campaign-analytics.md).
export interface UserDailyStat {
  id: number
  user_id: number
  date: string
  units_completed: number
  amount_spent_cents: number
  created_at: string
  updated_at: string
}

export interface CampaignStatsToday {
  label: "today_partial"
  completed_units: number
  spend_cents: number
}

export interface CampaignStatsSeries {
  series: UserDailyStat[]
  today: CampaignStatsToday | Record<string, never>
}

export interface CampaignDailyStat {
  id: number
  campaign_id: number
  date: string
  units_completed: number
  amount_spent_cents: number
  created_at: string
  updated_at: string
}

export interface CampaignStats {
  series: CampaignDailyStat[]
  today: CampaignStatsToday | Record<string, never>
}

// GET /campaign-types — flat map keyed by platform, unpaginated.
export type CampaignTypesByPlatform = Record<string, CampaignType[]>

export interface ListCampaignsParams {
  status?: CampaignStatus
  campaign_type_id?: string
  cursor?: string
  per_page?: number
}

export interface CreateCampaignPayload {
  campaign_type_id: string
  name: string
  description?: string | null
  target_units?: number
  unit_price_cents?: number
  fields?: Record<string, unknown>
  starts_at?: string
  ends_at?: string
}

// Only name/description/fields.* are ever applied outside draft/pending_review —
// the backend silently ignores the rest once a campaign is past draft. See
// campaigns.md "Behavior by status".
export interface UpdateCampaignPayload {
  name?: string
  description?: string | null
  target_units?: number
  unit_price_cents?: number
  fields?: Record<string, unknown>
  starts_at?: string
  ends_at?: string
}
