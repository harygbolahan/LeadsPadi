import { NavLink, useLocation } from "react-router-dom"
import { LayoutDashboard, Megaphone, Share2, GraduationCap, Menu } from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import { cn } from "@/lib/utils"

export function MobileBottomNav() {
  const { setMobileMenuOpen } = useUIStore()
  const location = useLocation()

  const isActive = (path: string, exact = false) => {
    if (exact) return location.pathname === path
    return location.pathname.startsWith(path)
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-card/95 backdrop-blur-md border-t border-border px-3 py-1.5 flex items-center justify-around shadow-lg">
      {/* Dashboard */}
      <NavLink
        to="/dashboard"
        className={cn(
          "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all",
          isActive("/dashboard", true) ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <LayoutDashboard className="w-5 h-5" />
        <span className="text-[10px]">Dashboard</span>
      </NavLink>

      {/* Orders */}
      <NavLink
        to="/campaigns"
        className={cn(
          "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all",
          isActive("/campaigns") && location.pathname !== "/campaigns/new"
            ? "text-primary font-bold"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Megaphone className="w-5 h-5" />
        <span className="text-[10px]">Orders</span>
      </NavLink>

      {/* Referral */}
      <NavLink
        to="/affiliate"
        className={cn(
          "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all",
          isActive("/affiliate") ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Share2 className="w-5 h-5" />
        <span className="text-[10px]">Referral</span>
      </NavLink>

      {/* Tutorial */}
      <NavLink
        to="/tutorials"
        className={cn(
          "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all",
          isActive("/tutorials") ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <GraduationCap className="w-5 h-5" />
        <span className="text-[10px]">Tutorial</span>
      </NavLink>

      {/* More */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-muted-foreground hover:text-foreground transition-all"
      >
        <Menu className="w-5 h-5" />
        <span className="text-[10px]">More</span>
      </button>
    </div>
  )
}
