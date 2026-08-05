import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface User {
  id: string
  name: string
  email: string
  company: string
  avatar?: string
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, name?: string) => void
  register: (name: string, email: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: {
        id: "usr_849201",
        name: "Oyekanmi Mubarak",
        email: "mubarak@campaignhq.com",
        company: "CampaignHQ Digital Media Enterprise",
      },
      isAuthenticated: true,
      login: (email, name = "Oyekanmi Mubarak") => {
        set({
          isAuthenticated: true,
          user: {
            id: `usr_${Math.floor(100000 + Math.random() * 900000)}`,
            name,
            email,
            company: "CampaignHQ Enterprise",
          },
        })
      },
      register: (name, email) => {
        set({
          isAuthenticated: true,
          user: {
            id: `usr_${Math.floor(100000 + Math.random() * 900000)}`,
            name,
            email,
            company: `${name}'s Agency`,
          },
        })
      },
      logout: () => {
        set({ isAuthenticated: false, user: null })
      },
    }),
    {
      name: "campaignhq_auth",
    },
  ),
)
