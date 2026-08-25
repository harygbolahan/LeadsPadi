import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiMessage } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"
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
      toast.add({ title: "Profile updated successfully", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to update profile", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => apiClient.patch<ApiMessage>("/profile/password", payload),
    onSuccess: () => {
      toast.add({ title: "Password changed successfully", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to change password", description: getErrorMessage(error), type: "error" })
    },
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
      toast.add({ title: "Notification preferences updated", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to update notification preferences", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useResendVerification() {
  return useMutation({
    mutationFn: () => apiClient.post<ApiMessage>("/auth/email/resend"),
    onSuccess: () => {
      toast.add({ title: "Verification email sent", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to send verification email", description: getErrorMessage(error), type: "error" })
    },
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
      toast.add({ title: "Email verified successfully", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to verify email", description: getErrorMessage(error), type: "error" })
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
      toast.add({ title: "Session revoked", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to revoke session", description: getErrorMessage(error), type: "error" })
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
      toast.add({ title: "API key created", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to create API key", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useRevokeApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (keyId: number) => apiClient.delete(`/auth/api-keys/${keyId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "api-keys"] })
      toast.add({ title: "API key revoked", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to revoke API key", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useEnableTwoFactor() {
  return useMutation({
    mutationFn: () => apiClient.post<ApiEnvelope<TwoFactorSetup>>("/auth/two-factor/enable").then((res) => res.data),
    onError: (error) => {
      toast.add({ title: "Failed to start two-factor setup", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useConfirmTwoFactor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code: string) => apiClient.post<ApiMessage>("/auth/two-factor/confirm", { code }),
    onSuccess: () => {
      useAuthStore.getState().fetchMe()
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me })
      toast.add({ title: "Two-factor authentication enabled", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to confirm two-factor code", description: getErrorMessage(error), type: "error" })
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
      toast.add({ title: "Two-factor authentication disabled", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to disable two-factor authentication", description: getErrorMessage(error), type: "error" })
    },
  })
}
