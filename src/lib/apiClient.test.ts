import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { apiClient, setActiveOrganizationId, setAuthToken } from "./apiClient"

describe("apiClient", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock)
    setAuthToken(null)
    setActiveOrganizationId(null)
  })

  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
  })

  it("sends bearer token and org header when set", async () => {
    setAuthToken("1|abc")
    setActiveOrganizationId("org-uuid")
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    )

    await apiClient.get("/health")

    const [, init] = fetchMock.mock.calls[0]
    expect(init.headers.Authorization).toBe("Bearer 1|abc")
    expect(init.headers["X-Organization-Id"]).toBe("org-uuid")
  })

  it("omits auth/org headers when not set", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    )

    await apiClient.get("/health")

    const [, init] = fetchMock.mock.calls[0]
    expect(init.headers.Authorization).toBeUndefined()
    expect(init.headers["X-Organization-Id"]).toBeUndefined()
  })

  it("sends a JSON body with a matching content-type on POST", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "1" } }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    )

    await apiClient.post("/campaigns", { title: "Test" })

    const [, init] = fetchMock.mock.calls[0]
    expect(init.headers["Content-Type"]).toBe("application/json")
    expect(init.body).toBe(JSON.stringify({ title: "Test" }))
  })

  it("throws a typed ApiError with message and error_code on failure", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ message: "Invalid credentials", error_code: "INVALID_CREDENTIALS" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    )

    await expect(apiClient.post("/auth/login", { email: "a@b.com", password: "x" })).rejects.toMatchObject({
      name: "ApiError",
      status: 401,
      message: "Invalid credentials",
      errorCode: "INVALID_CREDENTIALS",
    })
  })

  it("carries the validation errors map on 422 responses", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          message: "The given data was invalid.",
          error_code: "VALIDATION_FAILED",
          errors: { email: ["The email field is required."] },
        }),
        { status: 422, headers: { "Content-Type": "application/json" } },
      ),
    )

    await expect(apiClient.post("/auth/register", {})).rejects.toMatchObject({
      status: 422,
      errorCode: "VALIDATION_FAILED",
      errors: { email: ["The email field is required."] },
    })
  })

  it("returns undefined for 204 No Content responses", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    const result = await apiClient.delete("/auth/sessions/1")

    expect(result).toBeUndefined()
  })

  it("sends multipart form data without a JSON content-type", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: { url: "https://example.com/avatar.png" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    )

    const formData = new FormData()
    formData.append("file", new Blob(["fake"]), "avatar.png")
    await apiClient.upload("/profile/avatar", formData)

    const [, init] = fetchMock.mock.calls[0]
    expect(init.body).toBe(formData)
    expect(init.headers["Content-Type"]).toBeUndefined()
  })

  it("sends the Idempotency-Key header when provided", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    )

    await apiClient.post("/organizations/org-1/wallet/fund", { amount_cents: 5000 }, { idempotencyKey: "key-1" })

    const [, init] = fetchMock.mock.calls[0]
    expect(init.headers["Idempotency-Key"]).toBe("key-1")
  })
})
