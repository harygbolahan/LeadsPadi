import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getActiveOrganizationId, getAuthToken, setAuthToken } from "@/lib/apiClient"
import { useAuthStore } from "./authStore"

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

const fakeUser = {
  id: "9c1f6b2e-1a3d-4e2f-8b3a-2f6a9d0c1e11",
  name: "Jane Advertiser",
  email: "jane@example.com",
  phone: null,
  email_verified_at: null,
  two_factor_enabled: false,
  current_organization_id: "3b2e9f10-7a4c-4d1b-9e2a-6c8f1a0b2d33",
  last_login_at: null,
  created_at: "2026-08-07T10:15:00Z",
  updated_at: "2026-08-07T10:15:00Z",
}

describe("authStore", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    setAuthToken(null)
    useAuthStore.setState({ user: null, isAuthenticated: false, isInitializing: true })
  })

  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
  })

  it("logs in successfully and persists the token + active org", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: { user: fakeUser, token: "1|abc" } }))

    await useAuthStore.getState().login({ email: fakeUser.email, password: "secret123" })

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.user?.email).toBe(fakeUser.email)
    expect(getAuthToken()).toBe("1|abc")
    expect(getActiveOrganizationId()).toBe(fakeUser.current_organization_id)
  })

  it("rejects with the API error and leaves the store unauthenticated on invalid credentials", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ message: "These credentials do not match our records.", error_code: "INVALID_CREDENTIALS" }, 401),
    )

    await expect(useAuthStore.getState().login({ email: "x@y.com", password: "wrong" })).rejects.toMatchObject({
      errorCode: "INVALID_CREDENTIALS",
    })

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(getAuthToken()).toBeNull()
  })

  it("registers successfully and authenticates the new user", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: { user: fakeUser, token: "2|xyz" } }, 201))

    await useAuthStore.getState().register({
      name: fakeUser.name,
      email: fakeUser.email,
      password: "secret123",
      password_confirmation: "secret123",
    })

    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(getAuthToken()).toBe("2|xyz")
  })

  it("logs out and clears the session even if the revoke call fails", async () => {
    setAuthToken("1|abc")
    useAuthStore.setState({ user: fakeUser, isAuthenticated: true, isInitializing: false })
    fetchMock.mockResolvedValue(jsonResponse({ message: "boom" }, 500))

    await useAuthStore.getState().logout()

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
    expect(getAuthToken()).toBeNull()
  })

  it("initialize skips the /auth/me call when there is no stored token", async () => {
    await useAuthStore.getState().initialize()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(useAuthStore.getState().isInitializing).toBe(false)
  })

  it("initialize hydrates the user from /auth/me when a token is stored", async () => {
    setAuthToken("1|abc")
    fetchMock.mockResolvedValue(jsonResponse({ data: fakeUser }))

    await useAuthStore.getState().initialize()

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.user?.id).toBe(fakeUser.id)
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/auth/me"), expect.anything())
  })

  it("initialize clears a stale token when /auth/me fails", async () => {
    setAuthToken("1|expired")
    fetchMock.mockResolvedValue(jsonResponse({ message: "Unauthenticated.", error_code: "UNAUTHENTICATED" }, 401))

    await useAuthStore.getState().initialize()

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.isInitializing).toBe(false)
    expect(getAuthToken()).toBeNull()
  })
})
