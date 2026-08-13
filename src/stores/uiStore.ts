import { create } from "zustand"
import { persist } from "zustand/middleware"

interface UIState {
  sidebarCollapsed: boolean
  mobileMenuOpen: boolean
  theme: "light" | "dark"
  setSidebarCollapsed: (collapsed: boolean) => void
  toggleSidebar: () => void
  setMobileMenuOpen: (open: boolean) => void
  setTheme: (theme: "light" | "dark") => void
  toggleTheme: () => void
}

const applyThemeToDocument = (theme: "light" | "dark") => {
  if (typeof document === "undefined") return
  const root = document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(theme)
  try {
    localStorage.setItem("theme", theme)
  } catch {
    // ignore quota/security errors
  }
}

const getInitialTheme = (): "light" | "dark" => {
  if (typeof window === "undefined") return "light"
  try {
    const storedTheme = localStorage.getItem("theme")
    if (storedTheme === "dark" || storedTheme === "light") {
      return storedTheme
    }
    const uiStorage = localStorage.getItem("campaignhq-ui")
    if (uiStorage) {
      const parsed = JSON.parse(uiStorage)
      if (parsed?.state?.theme === "dark" || parsed?.state?.theme === "light") {
        return parsed.state.theme
      }
    }
  } catch {
    // fallback
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

const initialTheme = getInitialTheme()
applyThemeToDocument(initialTheme)

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileMenuOpen: false,
      theme: initialTheme,

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
      setTheme: (theme) => {
        set({ theme })
        applyThemeToDocument(theme)
      },
      toggleTheme: () =>
        set((s) => {
          const next = s.theme === "light" ? "dark" : "light"
          applyThemeToDocument(next)
          return { theme: next }
        }),
    }),
    {
      name: "campaignhq-ui",
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyThemeToDocument(state.theme)
        }
      },
    },
  ),
)
