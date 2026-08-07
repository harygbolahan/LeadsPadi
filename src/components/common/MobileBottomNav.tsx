import { NavLink, useLocation } from "react-router-dom"
import { LayoutDashboard, Megaphone, Plus, Wallet, Menu } from "lucide-react"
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

      {/* Center Action Button: + Create Campaign */}
      <NavLink
        to="/campaigns/new"
        className="flex flex-col items-center justify-center -mt-5 w-12 h-12 rounded-full bg-primary text-white shadow-lg shadow-primary/30 active:scale-95 transition-all"
      >
        <Plus className="w-6 h-6" />
      </NavLink>

      {/* Wallet */}
      <NavLink
        to="/wallet"
        className={cn(
          "flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all",
          isActive("/wallet") ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Wallet className="w-5 h-5" />
        <span className="text-[10px]">Wallet</span>
      </NavLink>

      {/* Menu Trigger */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-muted-foreground hover:text-foreground transition-all"
      >
        <Menu className="w-5 h-5" />
        <span className="text-[10px]">Menu</span>
      </button>
    </div>
  )
}
