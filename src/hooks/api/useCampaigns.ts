import { useRef } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"
import type {
  Campaign,
  CampaignStats,
  CampaignStatus,
  CampaignType,
  CampaignStatsSeries,
  CampaignTypesByPlatform,
  CreateCampaignPayload,
  ListCampaignsParams,
  RawCampaignType,
  UpdateCampaignPayload,
} from "@/types/campaign"
import { queryKeys } from "./queryKeys"

interface CampaignsParams {
  per_page?: number
  status?: CampaignStatus
}

export function useCampaigns(params: CampaignsParams = {}) {
  return useQuery({
    queryKey: queryKeys.campaigns.flat(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.status) search.set("status", params.status)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<Campaign>>(`/campaigns${query ? `?${query}` : ""}`).then((res) => res.data)
    },
  })
}

// Cursor-paginated variant that keeps `links` around, for the campaign list
// page's pagination controls (per campaigns.md, this endpoint uses opaque
// cursors, not page numbers).
export function useCampaignsList(params: ListCampaignsParams = {}) {
  return useQuery({
    queryKey: queryKeys.campaigns.list(params),
    queryFn: () => {
      const search = new URLSearchParams()
      if (params.per_page) search.set("per_page", String(params.per_page))
      if (params.status) search.set("status", params.status)
      if (params.campaign_type_id) search.set("campaign_type_id", params.campaign_type_id)
      if (params.cursor) search.set("cursor", params.cursor)
      const query = search.toString()
      return apiClient.get<ApiListEnvelope<Campaign>>(`/campaigns${query ? `?${query}` : ""}`)
    },
  })
}

export function cursorFromUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    return new URL(url).searchParams.get("cursor")
  } catch {
    return null
  }
}

export function useCampaign(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.campaigns.detail(id ?? ""),
    queryFn: () => apiClient.get<ApiEnvelope<Campaign>>(`/campaigns/${id}`).then((res) => res.data),
    enabled: !!id,
  })
}

function normalizeRawCampaignType(raw: RawCampaignType): CampaignType {
  const { uuid, ...rest } = raw
  return { ...rest, id: uuid }
}

export function useCampaignTypes() {
  return useQuery({
    queryKey: queryKeys.campaigns.types,
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<Record<string, RawCampaignType[]>>>("/campaign-types")
        .then((res): CampaignTypesByPlatform => {
          const normalized: CampaignTypesByPlatform = {}
          for (const [platform, types] of Object.entries(res.data)) {
            normalized[platform] = types.map(normalizeRawCampaignType)
          }
          return normalized
        }),
  })
}

export function useCampaignType(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.campaigns.type(id ?? ""),
    queryFn: () => apiClient.get<ApiEnvelope<CampaignType>>(`/campaign-types/${id}`).then((res) => res.data),
    enabled: !!id,
  })
}

export function useMyCampaignStats(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.campaigns.myStats(from, to),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<CampaignStatsSeries>>(`/campaign-stats?from=${from}&to=${to}`)
        .then((res) => res.data),
  })
}

export function useCampaignStats(campaignId: string | undefined, from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.campaigns.stats(campaignId ?? "", from, to),
    queryFn: () =>
      apiClient
        .get<ApiEnvelope<CampaignStats>>(`/campaigns/${campaignId}/stats?from=${from}&to=${to}`)
        .then((res) => res.data),
    enabled: !!campaignId,
  })
}

function useInvalidateCampaigns() {
  const queryClient = useQueryClient()
  return (campaignId?: string) => {
    queryClient.invalidateQueries({ queryKey: ["campaigns"] })
    if (campaignId) queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.detail(campaignId) })
  }
}

// Create + launch is one call now: it validates, debits the wallet, and pushes
// to the fulfillment partner. The response's `status` is the outcome
// (`syncing`/`active` = live, `approved` = scheduled, `draft` = payment failed,
// `sync_failed` = debited but partner push failed). A per-hook-instance
// Idempotency-Key means a double-click / retry returns the same campaign
// instead of creating a second one (and a second debit).
export function useCreateCampaign() {
  const invalidate = useInvalidateCampaigns()
  const idempotencyKey = useRef(crypto.randomUUID()).current
  return useMutation({
    mutationFn: (payload: CreateCampaignPayload) =>
      apiClient.post<ApiEnvelope<Campaign>>("/campaigns", payload, { idempotencyKey }).then((res) => res.data),
    onSuccess: () => {
      // No toast here — the caller inspects the returned status and shows the
      // right message ("live" / "scheduled" / "add funds to launch").
      invalidate()
    },
    onError: (error) => {
      toast.add({ title: "Failed to create campaign", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useUpdateCampaign(campaignId: string) {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (payload: UpdateCampaignPayload) =>
      apiClient.patch<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}`, payload).then((res) => res.data),
    onSuccess: () => {
      invalidate(campaignId)
      toast.add({ title: "Campaign updated successfully", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to update campaign", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useDeleteCampaign() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (campaignId: string) => apiClient.delete(`/campaigns/${campaignId}`),
    onSuccess: () => {
      invalidate()
      toast.add({ title: "Campaign deleted", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to delete campaign", description: getErrorMessage(error), type: "error" })
    },
  })
}

// Lifecycle actions take the campaign id as a mutate-time argument (rather
// than a hook-instantiation argument) so a single hook instance can act on
// many rows from a list page, not just one campaign's detail page.

// Retry launching a campaign stuck as `draft` because an earlier attempt
// couldn't charge the wallet (the advertiser has since added funds). Returns
// 200 with the campaign either way — check `status` for the outcome.
export function useSubmitCampaign() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (campaignId: string) =>
      apiClient.post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/submit`).then((res) => res.data),
    onSuccess: (data, campaignId) => {
      invalidate(campaignId)
      if (data.status === "draft") {
        toast.add({ title: "Still can't take payment", description: data.launch_error ?? undefined, type: "error" })
      } else {
        toast.add({ title: "Campaign is launching", type: "success" })
      }
    },
    onError: (error) => {
      toast.add({ title: "Couldn't launch campaign", description: getErrorMessage(error), type: "error" })
    },
  })
}

// Re-attempt the fulfillment-partner push for a `sync_failed` campaign. The
// budget is already debited; automatic retries also run server-side.
export function useRetrySync() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (campaignId: string) =>
      apiClient.post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/retry-sync`).then((res) => res.data),
    onSuccess: (_data, campaignId) => {
      invalidate(campaignId)
      toast.add({ title: "Retrying launch", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Couldn't retry", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useCancelCampaign() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (campaignId: string) =>
      apiClient.post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/cancel`).then((res) => res.data),
    onSuccess: (_data, campaignId) => {
      invalidate(campaignId)
      toast.add({ title: "Campaign cancelled — any unspent budget was refunded", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to cancel campaign", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function usePauseCampaign() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (campaignId: string) =>
      apiClient.post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/pause`).then((res) => res.data),
    onSuccess: (_data, campaignId) => {
      invalidate(campaignId)
      toast.add({ title: "Campaign paused", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to pause campaign", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useResumeCampaign() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (campaignId: string) =>
      apiClient.post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/resume`).then((res) => res.data),
    onSuccess: (_data, campaignId) => {
      invalidate(campaignId)
      toast.add({ title: "Campaign resumed", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to resume campaign", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useIncreaseCampaignBudget() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: ({ campaignId, targetUnits }: { campaignId: string; targetUnits: number }) =>
      apiClient
        .post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/budget/increase`, { target_units: targetUnits })
        .then((res) => res.data),
    onSuccess: (_data, { campaignId }) => {
      invalidate(campaignId)
      toast.add({ title: "Campaign budget increased", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to increase campaign budget", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useDecreaseCampaignBudget() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: ({ campaignId, targetUnits }: { campaignId: string; targetUnits: number }) =>
      apiClient
        .post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/budget/decrease`, { target_units: targetUnits })
        .then((res) => res.data),
    onSuccess: (_data, { campaignId }) => {
      invalidate(campaignId)
      toast.add({ title: "Campaign budget decreased", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to decrease campaign budget", description: getErrorMessage(error), type: "error" })
    },
  })
}

