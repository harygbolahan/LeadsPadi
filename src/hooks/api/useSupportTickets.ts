import { useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"
import { getEcho } from "@/lib/echoClient"
import { useAuthStore } from "@/stores/authStore"
import type { CreateTicketPayload, ReplyTicketPayload, SupportTicket } from "@/types/support"
import { queryKeys } from "./queryKeys"

// Polling fallback interval — matches TaskFarm's graceful-degradation design.
// Live push (Pusher) supersedes this when configured, but this is the only
// path verifiable locally since no real Pusher account is provisioned yet.
const LIVE_UPDATE_POLL_INTERVAL_MS = 20_000

function buildTicketFormData(fields: { subject?: string; body?: string; priority?: string; attachment?: File }) {
  const formData = new FormData()
  if (fields.subject !== undefined) formData.set("subject", fields.subject)
  if (fields.body !== undefined && fields.body !== "") formData.set("body", fields.body)
  if (fields.priority !== undefined) formData.set("priority", fields.priority)
  if (fields.attachment) formData.set("attachment", fields.attachment)
  return formData
}

interface ListTicketsParams {
  page?: number
  per_page?: number
}

export function useSupportTickets(params: ListTicketsParams = {}) {
  return useQuery({
    queryKey: queryKeys.supportTickets.list(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.page) search.set("page", String(params.page))
      if (params.per_page) search.set("per_page", String(params.per_page))
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<SupportTicket>>(`/support-tickets${query ? `?${query}` : ""}`)
    },
  })
}

export function useSupportTicket(ticketId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.supportTickets.detail(ticketId ?? ""),
    queryFn: () =>
      apiClient.get<ApiEnvelope<SupportTicket>>(`/support-tickets/${ticketId}`).then((res) => res.data),
    enabled: !!ticketId,
  })
}

export function useCreateSupportTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateTicketPayload) => {
      const { subject, body, priority, attachment } = payload
      if (attachment) {
        const formData = buildTicketFormData({ subject, body, priority, attachment })
        return apiClient.upload<ApiEnvelope<SupportTicket>>("/support-tickets", formData).then((res) => res.data)
      }
      return apiClient
        .post<ApiEnvelope<SupportTicket>>("/support-tickets", { subject, body, priority })
        .then((res) => res.data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] })
      toast.add({ title: "Support ticket created", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to create support ticket", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useReplyToTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ticketId, body, attachment }: ReplyTicketPayload) => {
      if (attachment) {
        const formData = buildTicketFormData({ body, attachment })
        return apiClient
          .upload<ApiEnvelope<SupportTicket>>(`/support-tickets/${ticketId}/messages`, formData)
          .then((res) => res.data)
      }
      return apiClient
        .post<ApiEnvelope<SupportTicket>>(`/support-tickets/${ticketId}/messages`, { body })
        .then((res) => res.data)
    },
    onSuccess: (ticket, { ticketId }) => {
      // A reply can land on a different ticket than the one posted to (resolved →
      // reopen window expired creates a new linked ticket instead) — refresh both.
      queryClient.setQueryData(queryKeys.supportTickets.detail(ticket.id), ticket)
      if (ticket.id !== ticketId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.supportTickets.detail(ticketId) })
      }
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] })
      toast.add({ title: "Reply sent", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to send reply", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useEscalateTicket() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ticketId: string) =>
      apiClient.post<ApiEnvelope<SupportTicket>>(`/support-tickets/${ticketId}/escalate`).then((res) => res.data),
    onSuccess: (ticket) => {
      queryClient.setQueryData(queryKeys.supportTickets.detail(ticket.id), ticket)
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] })
      toast.add({ title: "Ticket escalated", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to escalate ticket", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useMarkTicketRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ticketId: string) => apiClient.post<void>(`/support-tickets/${ticketId}/read`),
    onSuccess: (_data, ticketId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.supportTickets.detail(ticketId) })
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] })
    },
  })
}

// Keeps a ticket's detail query fresh in near-real-time: subscribes to the
// advertiser's private Pusher channel when Echo is configured, and always
// runs a 20s polling fallback (the only path testable without a real Pusher
// account provisioned).
export function useSupportTicketLiveUpdates(ticketId: string | undefined) {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)

  useEffect(() => {
    if (!ticketId) return

    const refetch = () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.supportTickets.detail(ticketId) })
    }

    const echo = userId ? getEcho() : null
    let channel: ReturnType<NonNullable<typeof echo>["private"]> | null = null

    if (echo && userId) {
      channel = echo.private(`advertiser.${userId}`)
      channel.listen(".support.message.posted", refetch)
    }

    const pollId = window.setInterval(refetch, LIVE_UPDATE_POLL_INTERVAL_MS)

    return () => {
      if (echo && channel) {
        channel.stopListening(".support.message.posted")
        echo.leave(`advertiser.${userId}`)
      }
      window.clearInterval(pollId)
    }
  }, [ticketId, userId, queryClient])
}
