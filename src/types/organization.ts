import type { User } from "@/stores/authStore"

export type OrganizationRole = "owner" | "admin" | "member"
export type BillingMode = "wallet" | "invoice"

export interface Organization {
  id: string
  name: string
  slug: string
  currency_code: string
  billing_mode: BillingMode
  is_suspended: boolean
  company_registration_number: string | null
  company_address: string | null
  tax_id: string | null
  created_at: string
  updated_at: string
}

export interface OrganizationMember {
  id: number
  role: OrganizationRole
  joined_at: string
  user: User
}

export interface OrganizationInvitation {
  id: string
  email: string
  role: OrganizationRole
  is_accepted: boolean
  is_expired: boolean
  expires_at: string
  invited_by: User
  created_at: string
}

export interface UpdateOrganizationPayload {
  name?: string
  currency_code?: string
  company_registration_number?: string | null
  company_address?: string | null
  tax_id?: string | null
}

export interface InviteMemberPayload {
  email: string
  role: OrganizationRole
}
