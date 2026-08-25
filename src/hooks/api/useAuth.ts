import { useMutation } from "@tanstack/react-query"
import { apiClient, type ApiMessage } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"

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
    onSuccess: () => {
      toast.add({ title: "Password reset link sent", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to send reset link", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => apiClient.post<ApiMessage>("/auth/password/reset", payload),
    onSuccess: () => {
      toast.add({ title: "Password reset successfully", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to reset password", description: getErrorMessage(error), type: "error" })
    },
  })
}

export interface ResendVerificationPayload {
  email: string
}

export function useResendVerificationPublic() {
  return useMutation({
    mutationFn: (payload: ResendVerificationPayload) =>
      apiClient.post<ApiMessage>("/auth/email/resend-verification", payload),
    onSuccess: () => {
      toast.add({ title: "Verification email sent", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to send verification email", description: getErrorMessage(error), type: "error" })
    },
  })
}
