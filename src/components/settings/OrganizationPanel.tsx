import { useState } from "react"
import {
  Building2, Users, Mail, Crown, ShieldCheck, UserMinus, Send, X,
  AlertTriangle, Info, ArrowLeftRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ApiError } from "@/lib/apiClient"
import { useAuthStore } from "@/stores/authStore"
import {
  useCurrentMembership, useInviteMember, useOrganization, useRemoveMember,
  useRevokeInvitation, useTransferOwnership, useUpdateMemberRole, useUpdateOrganization,
} from "@/hooks/api/useOrganization"
import type { OrganizationInvitation, OrganizationMember, OrganizationRole } from "@/types/organization"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter,
} from "@/components/ui/sheet"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"

const ROLE_LABEL: Record<OrganizationRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
}

const inputClass =
  "w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"

interface OrganizationPanelProps {
  onNotify: (message: string) => void
}

export function OrganizationPanel({ onNotify }: OrganizationPanelProps) {
  const currentUserId = useAuthStore((state) => state.user?.id)
  const organizationId = useAuthStore((state) => state.user?.current_organization_id) ?? null

  const { data: organization, isLoading: isOrgLoading } = useOrganization(organizationId)
  const { membership, members, isLoading: areMembersLoading } = useCurrentMembership(organizationId)

  const role = membership?.role ?? null
  const canManage = role === "owner" || role === "admin"
  const isOwner = role === "owner"

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isInviteOpen, setIsInviteOpen] = useState(false)
  const [transferTarget, setTransferTarget] = useState<OrganizationMember | null>(null)
  const [sessionInvitations, setSessionInvitations] = useState<OrganizationInvitation[]>([])

  const updateOrganization = useUpdateOrganization(organizationId ?? "")
  const updateMemberRole = useUpdateMemberRole(organizationId ?? "")
  const removeMember = useRemoveMember(organizationId ?? "")
  const inviteMember = useInviteMember(organizationId ?? "")
  const revokeInvitation = useRevokeInvitation(organizationId ?? "")
  const transferOwnership = useTransferOwnership(organizationId ?? "")

  const [orgForm, setOrgForm] = useState({
    name: "", currency_code: "", tax_id: "", company_address: "", company_registration_number: "",
  })
  const [orgFormError, setOrgFormError] = useState<string | null>(null)

  const openEdit = () => {
    if (!organization) return
    setOrgForm({
      name: organization.name,
      currency_code: organization.currency_code,
      tax_id: organization.tax_id ?? "",
      company_address: organization.company_address ?? "",
      company_registration_number: organization.company_registration_number ?? "",
    })
    setOrgFormError(null)
    setIsEditOpen(true)
  }

  const handleSaveOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    setOrgFormError(null)
    try {
      await updateOrganization.mutateAsync({
        name: orgForm.name,
        currency_code: orgForm.currency_code,
        tax_id: orgForm.tax_id || null,
        company_address: orgForm.company_address || null,
        company_registration_number: orgForm.company_registration_number || null,
      })
      setIsEditOpen(false)
      onNotify("Organization profile updated")
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "CURRENCY_LOCKED") {
        setOrgFormError("Currency can't be changed after the wallet's first transaction.")
      } else if (err instanceof ApiError) {
        setOrgFormError(err.message)
      } else {
        setOrgFormError("Something went wrong. Please try again.")
      }
    }
  }

  const [inviteForm, setInviteForm] = useState<{ email: string; role: "admin" | "member" }>({
    email: "", role: "member",
  })
  const [inviteError, setInviteError] = useState<string | null>(null)

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setInviteError(null)
    try {
      const invitation = await inviteMember.mutateAsync(inviteForm)
      setSessionInvitations((prev) => [invitation, ...prev])
      setInviteForm({ email: "", role: "member" })
      setIsInviteOpen(false)
      onNotify(`Invitation sent to ${invitation.email}`)
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "ALREADY_A_MEMBER") {
        setInviteError("This person is already a member of the organization.")
      } else if (err instanceof ApiError) {
        setInviteError(err.message)
      } else {
        setInviteError("Something went wrong. Please try again.")
      }
    }
  }

  const handleRevokeInvitation = async (invitation: OrganizationInvitation) => {
    try {
      await revokeInvitation.mutateAsync(invitation.id)
      setSessionInvitations((prev) => prev.filter((i) => i.id !== invitation.id))
      onNotify(`Invitation to ${invitation.email} revoked`)
    } catch {
      onNotify("Couldn't revoke that invitation. Please try again.")
    }
  }

  const handleRoleChange = async (member: OrganizationMember, newRole: "admin" | "member") => {
    try {
      await updateMemberRole.mutateAsync({ userId: member.user.id, role: newRole })
      onNotify(`${member.user.name} is now ${ROLE_LABEL[newRole]}`)
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "LAST_OWNER_CANNOT_BE_REMOVED") {
        onNotify("Transfer ownership to someone else before changing this role.")
      } else {
        onNotify("Couldn't update that member's role.")
      }
    }
  }

  const handleRemoveMember = async (member: OrganizationMember) => {
    try {
      await removeMember.mutateAsync(member.user.id)
      onNotify(`${member.user.name} removed from the organization`)
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "LAST_OWNER_CANNOT_BE_REMOVED") {
        onNotify("Transfer ownership to someone else before removing this member.")
      } else {
        onNotify("Couldn't remove that member.")
      }
    }
  }

  const handleTransferOwnership = async () => {
    if (!transferTarget) return
    try {
      await transferOwnership.mutateAsync(transferTarget.user.id)
      onNotify(`Ownership transferred to ${transferTarget.user.name}`)
      setTransferTarget(null)
    } catch {
      onNotify("Ownership transfer failed. Please try again.")
      setTransferTarget(null)
    }
  }

  if (!organizationId) return null

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Organization Profile Card */}
      <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-foreground">Organization Workspace</h3>
                <p className="text-[11px] text-muted-foreground">Profile shared by everyone in this org</p>
              </div>
            </div>
            {organization?.is_suspended && (
              <span className="px-2.5 py-0.5 rounded-full bg-destructive/10 text-destructive text-[10px] font-black">
                Suspended
              </span>
            )}
          </div>

          {isOrgLoading || !organization ? (
            <div className="space-y-2.5">
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-xl" />
            </div>
          ) : (
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Organization Name</span>
                <span className="font-extrabold text-foreground truncate max-w-[180px]">{organization.name}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Currency</span>
                <span className="font-extrabold text-foreground">{organization.currency_code}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Billing Mode</span>
                <span className="font-extrabold text-foreground capitalize">{organization.billing_mode}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Tax ID</span>
                <span className="font-extrabold text-foreground">{organization.tax_id ?? "—"}</span>
              </div>
            </div>
          )}
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openEdit}
            disabled={!organization}
            className="w-full h-10 mt-3 rounded-xl border border-border bg-card text-foreground font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-muted transition-all disabled:opacity-50"
          >
            Edit Organization Profile
          </button>
        )}
      </div>

      {/* Members Card */}
      <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-foreground">Members</h3>
                <p className="text-[11px] text-muted-foreground">{members?.length ?? 0} people in this organization</p>
              </div>
            </div>
          </div>

          {areMembersLoading || !members ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {members.map((member) => {
                const isSelf = member.user.id === currentUserId
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-muted/40"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                        <span className="text-primary font-extrabold text-xs">{member.user.name[0]}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-foreground truncate">
                          {member.user.name} {isSelf && <span className="text-muted-foreground font-medium">(you)</span>}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">{member.user.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {member.role === "owner" ? (
                        <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black flex items-center gap-1">
                          <Crown className="w-3 h-3" /> Owner
                        </span>
                      ) : canManage ? (
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member, e.target.value as "admin" | "member")}
                          disabled={updateMemberRole.isPending}
                          className="h-8 px-2 text-[11px] font-bold bg-card border border-border/80 rounded-lg focus:outline-none"
                        >
                          <option value="admin">Admin</option>
                          <option value="member">Member</option>
                        </select>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-muted text-foreground text-[10px] font-black">
                          {ROLE_LABEL[member.role]}
                        </span>
                      )}

                      {isOwner && member.role !== "owner" && (
                        <button
                          type="button"
                          onClick={() => setTransferTarget(member)}
                          title="Make owner"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {canManage && !isSelf && member.role !== "owner" && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member)}
                          disabled={removeMember.isPending}
                          title="Remove member"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setIsInviteOpen(true)}
            className="w-full h-10 mt-3 rounded-xl bg-primary/10 text-primary font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-primary/20 transition-all"
          >
            <Mail className="w-3.5 h-3.5" /> Invite Member
          </button>
        )}
      </div>

      {/* Pending Invitations (this session only — no list endpoint exists) */}
      {canManage && sessionInvitations.length > 0 && (
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-3 md:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-foreground">Invitations Sent This Session</h3>
                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Info className="w-3 h-3" /> The API can't list pending invitations — this list resets on reload.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {sessionInvitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 text-xs">
                <div>
                  <span className="font-extrabold text-foreground">{invitation.email}</span>
                  <span className="text-muted-foreground ml-2">{ROLE_LABEL[invitation.role]}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRevokeInvitation(invitation)}
                  disabled={revokeInvitation.isPending}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-destructive hover:bg-destructive/10 font-bold text-[11px] transition-colors"
                >
                  <X className="w-3 h-3" /> Revoke
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Organization Drawer */}
      <Sheet open={isEditOpen} onOpenChange={setIsEditOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Edit Organization Profile</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Update the details shared across your organization.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSaveOrganization} className="space-y-4">
            {orgFormError && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{orgFormError}</span>
              </div>
            )}

            <div>
              <label htmlFor="org-name" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Organization Name
              </label>
              <input
                id="org-name"
                type="text"
                required
                minLength={2}
                value={orgForm.name}
                onChange={(e) => setOrgForm((f) => ({ ...f, name: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="org-currency" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Currency Code
              </label>
              <input
                id="org-currency"
                type="text"
                required
                maxLength={3}
                value={orgForm.currency_code}
                onChange={(e) => setOrgForm((f) => ({ ...f, currency_code: e.target.value.toUpperCase() }))}
                className={cn(inputClass, "uppercase")}
              />
            </div>

            <div>
              <label htmlFor="org-tax-id" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Tax ID
              </label>
              <input
                id="org-tax-id"
                type="text"
                value={orgForm.tax_id}
                onChange={(e) => setOrgForm((f) => ({ ...f, tax_id: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="org-registration" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Company Registration Number
              </label>
              <input
                id="org-registration"
                type="text"
                value={orgForm.company_registration_number}
                onChange={(e) => setOrgForm((f) => ({ ...f, company_registration_number: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="org-address" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Company Address
              </label>
              <input
                id="org-address"
                type="text"
                value={orgForm.company_address}
                onChange={(e) => setOrgForm((f) => ({ ...f, company_address: e.target.value }))}
                className={inputClass}
              />
            </div>

            <SheetFooter className="p-0 pt-4 border-t border-border/50 flex flex-row gap-2">
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="flex-1 h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateOrganization.isPending}
                className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
              >
                {updateOrganization.isPending ? "Saving…" : "Save Changes"}
              </button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Invite Member Drawer */}
      <Sheet open={isInviteOpen} onOpenChange={setIsInviteOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Invite a Member</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              They'll receive an email with a link to join this organization.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleInvite} className="space-y-4">
            {inviteError && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{inviteError}</span>
              </div>
            )}

            <div>
              <label htmlFor="invite-email" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Email Address
              </label>
              <input
                id="invite-email"
                type="email"
                required
                value={inviteForm.email}
                onChange={(e) => setInviteForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="colleague@company.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="invite-role" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Role
              </label>
              <select
                id="invite-role"
                value={inviteForm.role}
                onChange={(e) => setInviteForm((f) => ({ ...f, role: e.target.value as "admin" | "member" }))}
                className={inputClass}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <SheetFooter className="p-0 pt-4 border-t border-border/50 flex flex-row gap-2">
              <button
                type="button"
                onClick={() => setIsInviteOpen(false)}
                className="flex-1 h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={inviteMember.isPending}
                className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
              >
                {inviteMember.isPending ? "Sending…" : "Send Invitation"}
              </button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Transfer Ownership Confirmation */}
      <Dialog open={!!transferTarget} onOpenChange={(open) => !open && setTransferTarget(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-2">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">Transfer Ownership?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              <span className="font-bold text-foreground">{transferTarget?.user.name}</span> will become the new owner.
              You'll be demoted to Admin — you'll keep your membership but lose owner-only actions like transferring
              ownership again.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button
              type="button"
              onClick={() => setTransferTarget(null)}
              className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleTransferOwnership}
              disabled={transferOwnership.isPending}
              className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
            >
              {transferOwnership.isPending ? "Transferring…" : "Yes, Transfer Ownership"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
