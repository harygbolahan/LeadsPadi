import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiMessage } from "@/lib/apiClient"
import { useAuthStore, type User } from "@/stores/authStore"
import type {
  ApiKey,
  ChangePasswordPayload,
  CreatedApiKey,
  NotificationPreference,
  Session,
  TwoFactorSetup,
  UpdateNotificationPreferencesPayload,
  UpdateProfilePayload,
} from "@/types/profile"
import { queryKeys } from "./queryKeys"

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => apiClient.get<ApiEnvelope<User>>("/profile").then((res) => res.data),
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      apiClient.patch<ApiEnvelope<User>>("/profile", payload).then((res) => res.data),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me, user)
      useAuthStore.getState().setUser(user)
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => apiClient.patch<ApiMessage>("/profile/password", payload),
  })
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: ["profile", "notification-preferences"] as const,
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<NotificationPreference[]>>("/profile/notification-preferences")
        .then((res) => res.data),
  })
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateNotificationPreferencesPayload) =>
      apiClient
        .patch<ApiEnvelope<NotificationPreference[]>>("/profile/notification-preferences", payload)
        .then((res) => res.data),
    onSuccess: (preferences) => {
      queryClient.setQueryData(["profile", "notification-preferences"], preferences)
    },
  })
}

export function useResendVerification() {
  return useMutation({
    mutationFn: () => apiClient.post<ApiMessage>("/auth/email/resend"),
  })
}

export function useVerifyEmailOtp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code: string) =>
      apiClient.post<ApiEnvelope<User>>("/auth/email/verify", { code }).then((res) => res.data),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me, user)
      useAuthStore.getState().setUser(user)
    },
  })
}

export function useSessions() {
  return useQuery({
    queryKey: ["auth", "sessions"] as const,
    queryFn: () => apiClient.get<ApiEnvelope<Session[]>>("/auth/sessions").then((res) => res.data),
  })
}

export function useRevokeSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (sessionId: number) => apiClient.delete(`/auth/sessions/${sessionId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "sessions"] })
    },
  })
}

export function useApiKeys() {
  return useQuery({
    queryKey: ["auth", "api-keys"] as const,
    queryFn: () => apiClient.get<ApiEnvelope<ApiKey[]>>("/auth/api-keys").then((res) => res.data),
  })
}

export function useCreateApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (name: string) =>
      apiClient.post<ApiEnvelope<CreatedApiKey>>("/auth/api-keys", { name }).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "api-keys"] })
    },
  })
}

export function useRevokeApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (keyId: number) => apiClient.delete(`/auth/api-keys/${keyId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "api-keys"] })
    },
  })
}

export function useEnableTwoFactor() {
  return useMutation({
    mutationFn: () => apiClient.post<ApiEnvelope<TwoFactorSetup>>("/auth/two-factor/enable").then((res) => res.data),
  })
}

export function useConfirmTwoFactor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code: string) => apiClient.post<ApiMessage>("/auth/two-factor/confirm", { code }),
    onSuccess: () => {
      useAuthStore.getState().fetchMe()
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me })
    },
  })
}

export function useDisableTwoFactor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (password: string) => apiClient.delete<ApiMessage>("/auth/two-factor", { body: { password } }),
    onSuccess: () => {
      useAuthStore.getState().fetchMe()
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me })
    },
  })
}
