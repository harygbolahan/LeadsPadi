import { useMutation } from "@tanstack/react-query"
import { apiClient, type ApiMessage } from "@/lib/apiClient"

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  token: string
  email: string
  password: string
  password_confirmation: string
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => apiClient.post<ApiMessage>("/auth/password/forgot", payload),
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => apiClient.post<ApiMessage>("/auth/password/reset", payload),
  })
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: ({ id, hash }: { id: string; hash: string }) =>
      apiClient.post<ApiMessage>(`/auth/email/verify/${id}/${hash}`),
  })
}

export interface ResendVerificationPayload {
  email: string
}

export function useResendVerificationPublic() {
  return useMutation({
    mutationFn: (payload: ResendVerificationPayload) =>
      apiClient.post<ApiMessage>("/auth/email/resend-verification", payload),
  })
}
