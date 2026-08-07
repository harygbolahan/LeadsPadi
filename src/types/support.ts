// See CampaignHQBackend/docs/frontend-integration/user/support-tickets.md

export type TicketStatus = "open" | "pending" | "resolved" | "closed"
export type TicketPriority = "low" | "normal" | "high" | "urgent"

export const TICKET_STATUS_META: Record<TicketStatus, { label: string; color: string; bg: string }> = {
  open: { label: "Open", color: "text-info", bg: "bg-info/10" },
  pending: { label: "Awaiting You", color: "text-warning", bg: "bg-warning/10" },
  resolved: { label: "Resolved", color: "text-success", bg: "bg-success/10" },
  closed: { label: "Closed", color: "text-muted-foreground", bg: "bg-muted" },
}

export const TICKET_PRIORITY_META: Record<TicketPriority, { label: string; color: string; bg: string }> = {
  low: { label: "Low", color: "text-muted-foreground", bg: "bg-muted" },
  normal: { label: "Normal", color: "text-info", bg: "bg-info/10" },
  high: { label: "High", color: "text-warning", bg: "bg-warning/10" },
  urgent: { label: "Urgent", color: "text-destructive", bg: "bg-destructive/10" },
}

export interface TicketPerson {
  id: string
  name: string
  email: string
}

// AdminUser is a separate guard/table — its id is a plain integer, not a UUID.
export interface TicketAdmin {
  id: number
  name: string
  email: string
}

export interface SupportTicketMessage {
  id: number
  author_user: TicketPerson | null
  author_admin: TicketAdmin | null
  body: string
  created_at: string
}

export interface SupportTicket {
  id: string
  organization_id: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  opened_by: TicketPerson
  assigned_to_admin: TicketAdmin | null
  resolved_at: string | null
  messages: SupportTicketMessage[]
  created_at: string
  updated_at: string
}

export interface CreateTicketPayload {
  subject: string
  body: string
  priority?: TicketPriority
}
