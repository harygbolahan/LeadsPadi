import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"
import type { ReferralCommission, ReferralPayoutRequest, ReferralSummary } from "@/types/referral"
import { queryKeys } from "./queryKeys"

export function useReferral() {
  return useQuery({
    queryKey: queryKeys.referral.summary,
    queryFn: () => apiClient.get<ApiEnvelope<ReferralSummary>>("/referral").then((res) => res.data),
  })
}

export function useUpdateReferralCode() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (referral_code: string) =>
      apiClient.patch<ApiEnvelope<{ referral_code: string }>>("/referral/code", { referral_code }).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.referral.summary })
      toast.add({ title: "Referral code updated", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to update referral code", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useReferralCommissions() {
  return useQuery({
    queryKey: queryKeys.referral.commissions(),
    queryFn: () => apiClient.get<ApiListEnvelope<ReferralCommission>>("/referral/commissions"),
  })
}

export function useClaimReferralPayout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient.post<ApiEnvelope<ReferralPayoutRequest>>("/referral/payouts").then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.referral.summary })
      queryClient.invalidateQueries({ queryKey: ["referral", "commissions"] })
      toast.add({ title: "Payout requested", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to request payout", description: getErrorMessage(error), type: "error" })
    },
  })
}
