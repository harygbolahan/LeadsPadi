import Echo from "laravel-echo"
import Pusher from "pusher-js"
import type { ChannelAuthorizationData } from "pusher-js/types/src/core/auth/options"
import { getAuthToken } from "./apiClient"

const PUSHER_APP_KEY = import.meta.env.VITE_PUSHER_APP_KEY
const PUSHER_APP_CLUSTER = import.meta.env.VITE_PUSHER_APP_CLUSTER
const API_BASE_URL = import.meta.env.VITE_API_URL // already '.../api/v1'

let echo: Echo<"pusher"> | null = null

// Lazy singleton — returns null (and callers must fall back to polling) when
// Pusher credentials aren't configured, e.g. local dev with no Pusher account.
export function getEcho(): Echo<"pusher"> | null {
  if (echo) return echo
  if (!PUSHER_APP_KEY || !PUSHER_APP_CLUSTER) return null

  ;(window as unknown as { Pusher: typeof Pusher }).Pusher = Pusher

  echo = new Echo({
    broadcaster: "pusher",
    key: PUSHER_APP_KEY,
    cluster: PUSHER_APP_CLUSTER,
    forceTLS: true,
    authorizer: (channel: { name: string }) => ({
      authorize: (socketId: string, callback: (error: Error | null, data: ChannelAuthorizationData | null) => void) => {
        const token = getAuthToken()
        fetch(`${API_BASE_URL}/broadcasting/auth`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ socket_id: socketId, channel_name: channel.name }),
        })
          .then((res) => res.json())
          .then((data: ChannelAuthorizationData) => callback(null, data))
          .catch((err) => callback(err instanceof Error ? err : new Error(String(err)), null))
      },
    }),
  })

  return echo
}

export function disconnectEcho(): void {
  echo?.disconnect()
  echo = null
}
