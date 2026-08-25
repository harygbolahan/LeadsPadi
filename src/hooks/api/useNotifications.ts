import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope, type ApiMessage } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"
import type { AppNotification } from "@/types/notification"
import { queryKeys } from "./queryKeys"

interface ListNotificationsParams {
  page?: number
  per_page?: number
  filter?: "unread"
}

function invalidateNotifications(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["notifications"] })
}

export function useNotifications(params: ListNotificationsParams = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications.list(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.page) search.set("page", String(params.page))
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.filter) search.set("filter", params.filter)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<AppNotification>>(`/notifications${query ? `?${query}` : ""}`)
    },
    enabled,
  })
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: () =>
      apiClient.get<ApiEnvelope<{ count: number }>>("/notifications/unread-count").then((res) => res.data.count),
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.patch<ApiEnvelope<AppNotification>>(`/notifications/${id}/read`).then((res) => res.data),
    onSuccess: () => invalidateNotifications(queryClient),
    onError: (error) => {
      toast.add({ title: "Failed to mark notification as read", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient.post<ApiMessage>("/notifications/read-all"),
    onSuccess: () => {
      invalidateNotifications(queryClient)
      toast.add({ title: "All notifications marked as read", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to mark notifications as read", description: getErrorMessage(error), type: "error" })
    },
  })
}
