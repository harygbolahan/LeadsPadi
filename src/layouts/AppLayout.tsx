import { Outlet, useLocation } from "react-router-dom"
import { AnimatePresence } from "framer-motion"
import { Sidebar } from "@/components/common/Sidebar"
import { Header } from "@/components/common/Header"
import { MobileDrawer } from "@/components/common/MobileDrawer"
import { MobileBottomNav } from "@/components/common/MobileBottomNav"
import { PageTransition } from "@/components/common/PageTransition"
import { TelegramFab } from "@/components/common/TelegramFab"
import { useUIStore } from "@/stores/uiStore"
import { cn } from "@/lib/utils"

export function AppLayout() {
  const { sidebarCollapsed } = useUIStore()
  const location = useLocation()

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-white">
      {/* Fixed Left Sidebar (Desktop >768px) */}
      <Sidebar />

      {/* Slide-over Mobile Drawer (<768px) */}
      <MobileDrawer />

      {/* Mobile Bottom Navigation Bar (<768px) */}
      <MobileBottomNav />

      {/* Main Content Shell */}
      <div
        className={cn(
          "flex flex-col min-h-screen transition-all duration-300",
          sidebarCollapsed ? "ml-0 md:ml-16" : "ml-0 md:ml-64",
        )}
      >
        {/* Top Header Navigation */}
        <Header />

        {/* Dynamic Page Workspace */}
        <main className="flex-1 pb-20 md:pb-8">
          <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Floating Telegram Action Button */}
      <TelegramFab />
    </div>
  )
}
