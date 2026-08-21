import { create } from "zustand"
import { apiClient, getAuthToken, setAuthToken, type ApiEnvelope } from "@/lib/apiClient"

export interface User {
  id: string
  name: string
  username: string
  email: string
  phone: string | null
  email_verified_at: string | null
  email_verification_required: boolean
  two_factor_enabled: boolean
  currency_code: string
  last_login_at: string | null
  created_at: string
  updated_at: string
}

interface AuthResult {
  user: User
  token: string
  two_factor_setup_required?: boolean
}

export interface LoginPayload {
  email: string
  password: string
  totp_code?: string
  device_name?: string
}

export interface RegisterPayload {
  name: string
  username: string
  email: string
  phone: string
  password: string
  password_confirmation: string
  referral_code?: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isInitializing: boolean
  initialize: () => Promise<void>
  fetchMe: () => Promise<void>
  login: (payload: LoginPayload) => Promise<AuthResult>
  register: (payload: RegisterPayload) => Promise<AuthResult>
  logout: () => Promise<void>
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,

  initialize: async () => {
    if (!getAuthToken()) {
      set({ isInitializing: false })
      return
    }
    await get().fetchMe()
  },

  fetchMe: async () => {
    try {
      const { data: user } = await apiClient.get<ApiEnvelope<User>>("/auth/me")
      set({ user, isAuthenticated: true, isInitializing: false })
    } catch {
      setAuthToken(null)
      set({ user: null, isAuthenticated: false, isInitializing: false })
    }
  },

  login: async (payload) => {
    const { data } = await apiClient.post<ApiEnvelope<AuthResult>>("/auth/login", payload)
    setAuthToken(data.token)
    set({ user: data.user, isAuthenticated: true, isInitializing: false })
    return data
  },

  register: async (payload) => {
    const { data } = await apiClient.post<ApiEnvelope<AuthResult>>("/auth/register", payload)
    setAuthToken(data.token)
    set({ user: data.user, isAuthenticated: true, isInitializing: false })
    return data
  },

  logout: async () => {
    try {
      await apiClient.post("/auth/logout")
    } catch {
      // best-effort revoke — clear local session regardless of API outcome
    } finally {
      setAuthToken(null)
      set({ user: null, isAuthenticated: false })
    }
  },

  setUser: (user) => set({ user }),
}))
