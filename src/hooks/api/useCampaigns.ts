import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope, type ApiListEnvelope } from "@/lib/apiClient"
import { toast } from "@/components/ui/toast"
import { getErrorMessage } from "@/lib/errorMessage"
import type {
  Campaign,
  CampaignAsset,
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

export function useCreateCampaign() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (payload: CreateCampaignPayload) =>
      apiClient.post<ApiEnvelope<Campaign>>("/campaigns", payload).then((res) => res.data),
    onSuccess: () => {
      // No success toast here — both callers immediately submit the draft, so
      // the meaningful outcome is the submit result, not "draft saved".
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

export function useSubmitCampaign() {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (campaignId: string) =>
      apiClient.post<ApiEnvelope<Campaign>>(`/campaigns/${campaignId}/submit`).then((res) => res.data),
    onSuccess: (_data, campaignId) => {
      invalidate(campaignId)
      toast.add({ title: "Campaign is now live", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Couldn't launch campaign", description: getErrorMessage(error), type: "error" })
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
      toast.add({ title: "Campaign cancelled", type: "success" })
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

export function useUploadCampaignAsset(campaignId: string) {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData()
      formData.append("asset", file)
      return apiClient
        .upload<ApiEnvelope<CampaignAsset>>(`/campaigns/${campaignId}/assets`, formData)
        .then((res) => res.data)
    },
    onSuccess: () => {
      invalidate(campaignId)
      toast.add({ title: "Asset uploaded successfully", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to upload asset", description: getErrorMessage(error), type: "error" })
    },
  })
}

export function useDeleteCampaignAsset(campaignId: string) {
  const invalidate = useInvalidateCampaigns()
  return useMutation({
    mutationFn: (assetId: string) => apiClient.delete(`/campaigns/${campaignId}/assets/${assetId}`),
    onSuccess: () => {
      invalidate(campaignId)
      toast.add({ title: "Asset deleted", type: "success" })
    },
    onError: (error) => {
      toast.add({ title: "Failed to delete asset", description: getErrorMessage(error), type: "error" })
    },
  })
}
