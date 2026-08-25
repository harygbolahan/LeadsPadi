import { ApiError } from "@/lib/apiClient"

// Pulls a user-facing message out of a thrown error. ApiError already carries
// the server's message (falling back to the HTTP status text) — reuse it
// instead of showing a generic toast whenever we have something more useful.
export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}
