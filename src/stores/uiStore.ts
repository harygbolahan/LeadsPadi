import { create } from "zustand"
import { persist } from "zustand/middleware"

interface UIState {
  sidebarCollapsed: boolean
  mobileMenuOpen: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
  toggleSidebar: () => void
  setMobileMenuOpen: (open: boolean) => void
}

// Dark mode is disabled: always render in light mode, ignoring OS preference
// and any theme saved by earlier versions of the app.
if (typeof document !== "undefined") {
  document.documentElement.classList.remove("dark")
  document.documentElement.classList.add("light")
  try {
    localStorage.removeItem("theme")
  } catch {
    // ignore quota/security errors
  }
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileMenuOpen: false,

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
    }),
    {
      name: "leadspadi-ui",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        mobileMenuOpen: state.mobileMenuOpen,
      }),
    },
  ),
)
