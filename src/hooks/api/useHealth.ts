import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/apiClient"
import { queryKeys } from "./queryKeys"

interface HealthResponse {
  status: string
  checks: {
    database: boolean
    cache: boolean
  }
}

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => apiClient.get<HealthResponse>("/health"),
  })
}
