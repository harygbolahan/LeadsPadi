import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiMessage } from "@/lib/apiClient"
import { useAuthStore } from "@/stores/authStore"
import type {
  InviteMemberPayload,
  Organization,
  OrganizationInvitation,
  OrganizationMember,
  OrganizationRole,
  UpdateOrganizationPayload,
} from "@/types/organization"
import { queryKeys } from "./queryKeys"

export function useOrganization(organizationId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.organizations.detail(organizationId ?? ""),
    queryFn: () =>
      apiClient.get<ApiEnvelope<Organization>>(`/organizations/${organizationId}`).then((res) => res.data),
    enabled: !!organizationId,
  })
}

export function useOrganizationMembers(organizationId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.organizations.members(organizationId ?? ""),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<OrganizationMember[]>>(`/organizations/${organizationId}/members`)
        .then((res) => res.data),
    enabled: !!organizationId,
  })
}

// The active org's members list doubles as "who am I in this org" — there is no
// dedicated endpoint for the caller's own membership/role.
export function useCurrentMembership(organizationId: string | null | undefined) {
  const userId = useAuthStore((state) => state.user?.id)
  const { data: members, ...rest } = useOrganizationMembers(organizationId)
  const membership = members?.find((member) => member.user.id === userId) ?? null
  return { membership, members, ...rest }
}

export function useUpdateOrganization(organizationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateOrganizationPayload) =>
      apiClient
        .patch<ApiEnvelope<Organization>>(`/organizations/${organizationId}`, payload)
        .then((res) => res.data),
    onSuccess: (organization) => {
      queryClient.setQueryData(queryKeys.organizations.detail(organizationId), organization)
    },
  })
}

export function useUpdateMemberRole(organizationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: OrganizationRole }) =>
      apiClient.patch<ApiMessage>(`/organizations/${organizationId}/members/${userId}`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations.members(organizationId) })
    },
  })
}

export function useRemoveMember(organizationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) => apiClient.delete(`/organizations/${organizationId}/members/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations.members(organizationId) })
    },
  })
}

export function useInviteMember(organizationId: string) {
  return useMutation({
    mutationFn: (payload: InviteMemberPayload) =>
      apiClient
        .post<ApiEnvelope<OrganizationInvitation>>(`/organizations/${organizationId}/invitations`, payload)
        .then((res) => res.data),
  })
}

export function useRevokeInvitation(organizationId: string) {
  return useMutation({
    mutationFn: (invitationId: string) =>
      apiClient.delete(`/organizations/${organizationId}/invitations/${invitationId}`),
  })
}

export function useTransferOwnership(organizationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: string) =>
      apiClient.post<ApiMessage>(`/organizations/${organizationId}/transfer-ownership`, { user_id: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations.members(organizationId) })
    },
  })
}
