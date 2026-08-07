const API_BASE_URL = import.meta.env.VITE_API_URL

const TOKEN_STORAGE_KEY = "campaignhq_token"
const ORG_STORAGE_KEY = "campaignhq_active_org_id"

let authToken: string | null = localStorage.getItem(TOKEN_STORAGE_KEY)
let activeOrganizationId: string | null = localStorage.getItem(ORG_STORAGE_KEY)

export function setAuthToken(token: string | null) {
  authToken = token
  if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token)
  else localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export function getAuthToken() {
  return authToken
}

export function setActiveOrganizationId(id: string | null) {
  activeOrganizationId = id
  if (id) localStorage.setItem(ORG_STORAGE_KEY, id)
  else localStorage.removeItem(ORG_STORAGE_KEY)
}

export function getActiveOrganizationId() {
  return activeOrganizationId
}

// Single-resource responses: { data: T }. List responses additionally carry
// pagination info — offset (`meta.current_page`) or cursor (`links.next` cursor URL)
// depending on the endpoint, per CONVENTIONS.md §4.
export interface ApiEnvelope<T> {
  data: T
}

export interface ApiListEnvelope<T> {
  data: T[]
  links: {
    first?: string | null
    last?: string | null
    prev: string | null
    next: string | null
  }
  meta?: {
    current_page?: number
    last_page?: number
    per_page?: number
    total?: number
    from?: number
    to?: number
    [key: string]: unknown
  }
}

export interface ApiMessage {
  message: string
}

export class ApiError extends Error {
  status: number
  errorCode?: string
  errors?: Record<string, string[]>

  constructor(message: string, status: number, errorCode?: string, errors?: Record<string, string[]>) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.errorCode = errorCode
    this.errors = errors
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  formData?: FormData
  idempotencyKey?: string
  signal?: AbortSignal
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, formData, idempotencyKey, signal } = options

  const headers: Record<string, string> = {
    Accept: "application/json",
  }

  if (authToken) headers.Authorization = `Bearer ${authToken}`
  if (activeOrganizationId) headers["X-Organization-Id"] = activeOrganizationId
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey

  let requestBody: BodyInit | undefined
  if (formData) {
    requestBody = formData
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json"
    requestBody = JSON.stringify(body)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: requestBody,
    signal,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const isJson = response.headers.get("content-type")?.includes("application/json")
  const payload = isJson ? await response.json() : undefined

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? response.statusText,
      response.status,
      payload?.error_code,
      payload?.errors,
    )
  }

  return payload as T
}

type GetOptions = Omit<RequestOptions, "method" | "body" | "formData">
type MutateOptions = Omit<RequestOptions, "method" | "body">
type DeleteOptions = Omit<RequestOptions, "method">

export const apiClient = {
  get: <T>(path: string, options?: GetOptions) => request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: MutateOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: MutateOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  put: <T>(path: string, body?: unknown, options?: MutateOptions) =>
    request<T>(path, { ...options, method: "PUT", body }),
  delete: <T>(path: string, options?: DeleteOptions) => request<T>(path, { ...options, method: "DELETE" }),
  upload: <T>(path: string, formData: FormData, options?: MutateOptions) =>
    request<T>(path, { ...options, method: "POST", formData }),
  getBlob: async (path: string, options?: GetOptions): Promise<{ blob: Blob; filename: string | null }> => {
    const headers: Record<string, string> = {}
    if (authToken) headers.Authorization = `Bearer ${authToken}`
    if (activeOrganizationId) headers["X-Organization-Id"] = activeOrganizationId

    const response = await fetch(`${API_BASE_URL}${path}`, { headers, signal: options?.signal })

    if (!response.ok) {
      const isJson = response.headers.get("content-type")?.includes("application/json")
      const payload = isJson ? await response.json() : undefined
      throw new ApiError(payload?.message ?? response.statusText, response.status, payload?.error_code, payload?.errors)
    }

    const disposition = response.headers.get("content-disposition")
    const filenameMatch = disposition?.match(/filename="?([^";]+)"?/)
    return { blob: await response.blob(), filename: filenameMatch?.[1] ?? null }
  },
}
