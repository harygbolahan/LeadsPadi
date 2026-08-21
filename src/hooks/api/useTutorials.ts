import { useQuery } from "@tanstack/react-query"
import { apiClient, type ApiEnvelope } from "@/lib/apiClient"
import type { Tutorial } from "@/types/tutorial"
import { queryKeys } from "./queryKeys"

export function useTutorials() {
  return useQuery({
    queryKey: queryKeys.tutorials.list,
    queryFn: () => apiClient.get<ApiEnvelope<Tutorial[]>>("/tutorials").then((res) => res.data),
  })
}

export function useTutorial(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.tutorials.detail(id ?? ""),
    queryFn: () => apiClient.get<ApiEnvelope<Tutorial>>(`/tutorials/${id}`).then((res) => res.data),
    enabled: !!id,
  })
}
