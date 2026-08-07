import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/apiClient"
import type { CreateTicketPayload, SupportTicket } from "@/types/support"
import { queryKeys } from "./queryKeys"

interface ListTicketsParams {
  page?: number
  per_page?: number
}

export function useSupportTickets(organizationId: string | null | undefined, params: ListTicketsParams = {}) {
  return useQuery({
    queryKey: queryKeys.supportTickets.list(organizationId ?? "", params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.page) search.set("page", String(params.page))
      if (params.per_page) search.set("per_page", String(params.per_page))
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<SupportTicket>>(
        `/organizations/${organizationId}/support-tickets${query ? `?${query}` : ""}`,
      )
    },
    enabled: !!organizationId,
  })
}

export function useSupportTicket(organizationId: string | null | undefined, ticketId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.supportTickets.detail(organizationId ?? "", ticketId ?? ""),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<SupportTicket>>(`/organizations/${organizationId}/support-tickets/${ticketId}`)
        .then((res) => res.data),
    enabled: !!organizationId && !!ticketId,
  })
}

export function useCreateSupportTicket(organizationId: string | null | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateTicketPayload) =>
      apiClient
        .post<ApiEnvelope<SupportTicket>>(`/organizations/${organizationId}/support-tickets`, payload)
        .then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets", organizationId ?? ""] })
    },
  })
}

export function useReplyToTicket(organizationId: string | null | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, body }: { ticketId: string; body: string }) =>
      apiClient
        .post<ApiEnvelope<SupportTicket>>(
          `/organizations/${organizationId}/support-tickets/${ticketId}/messages`,
          { body },
        )
        .then((res) => res.data),
    onSuccess: (ticket, { ticketId }) => {
      // A reply can land on a different ticket than the one posted to (resolved →
      // reopen window expired creates a new linked ticket instead) — refresh both.
      queryClient.setQueryData(queryKeys.supportTickets.detail(organizationId ?? "", ticket.id), ticket)
      if (ticket.id !== ticketId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.supportTickets.detail(organizationId ?? "", ticketId) })
      }
      queryClient.invalidateQueries({ queryKey: ["support-tickets", organizationId ?? ""] })
    },
  })
}
