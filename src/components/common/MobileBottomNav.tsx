import { NavLink, useLocation } from "react-router-dom"
import { LayoutDashboard, Megaphone, Share2, GraduationCap, Menu } from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"
import { cn } from "@/lib/utils"

export function MobileBottomNav() {
  const { setMobileMenuOpen, mobileMenuOpen } = useUIStore()
  const { data: unreadCount } = useUnreadNotificationCount()
  const location = useLocation()

  const isDashboardActive = location.pathname === "/" || location.pathname === "/dashboard"
  const isOrdersActive = location.pathname.startsWith("/campaigns") && location.pathname !== "/campaigns/new"
  const isReferralActive = location.pathname.startsWith("/affiliate")
  const isTutorialActive = location.pathname.startsWith("/tutorials")

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-card/90 backdrop-blur-xl border-t border-border/70 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.35)] pb-[calc(env(safe-area-inset-bottom,0px)+0.45rem)] pt-2 px-1.5"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {/* Dashboard */}
        <NavLink
          to="/dashboard"
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer select-none group",
            isDashboardActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div
            className={cn(
              "relative w-11 h-7.5 rounded-full flex items-center justify-center transition-all duration-200",
              isDashboardActive
                ? "bg-primary/15 text-primary shadow-xs"
                : "text-muted-foreground group-hover:text-foreground group-hover:bg-muted/60"
            )}
          >
            <LayoutDashboard className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
          </div>
          <span
            className={cn(
              "text-[10.5px] tracking-tight leading-none transition-colors",
              isDashboardActive ? "font-extrabold text-primary" : "font-semibold text-muted-foreground"
            )}
          >
            Dashboard
          </span>
          {isDashboardActive && (
            <span className="w-1 h-1 rounded-full bg-primary mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </NavLink>

        {/* Orders */}
        <NavLink
          to="/campaigns"
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer select-none group",
            isOrdersActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div
            className={cn(
              "relative w-11 h-7.5 rounded-full flex items-center justify-center transition-all duration-200",
              isOrdersActive
                ? "bg-primary/15 text-primary shadow-xs"
                : "text-muted-foreground group-hover:text-foreground group-hover:bg-muted/60"
            )}
          >
            <Megaphone className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
          </div>
          <span
            className={cn(
              "text-[10.5px] tracking-tight leading-none transition-colors",
              isOrdersActive ? "font-extrabold text-primary" : "font-semibold text-muted-foreground"
            )}
          >
            Orders
          </span>
          {isOrdersActive && (
            <span className="w-1 h-1 rounded-full bg-primary mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </NavLink>

        {/* Referral */}
        <NavLink
          to="/affiliate"
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer select-none group",
            isReferralActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div
            className={cn(
              "relative w-11 h-7.5 rounded-full flex items-center justify-center transition-all duration-200",
              isReferralActive
                ? "bg-primary/15 text-primary shadow-xs"
                : "text-muted-foreground group-hover:text-foreground group-hover:bg-muted/60"
            )}
          >
            <Share2 className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
          </div>
          <span
            className={cn(
              "text-[10.5px] tracking-tight leading-none transition-colors",
              isReferralActive ? "font-extrabold text-primary" : "font-semibold text-muted-foreground"
            )}
          >
            Referral
          </span>
          {isReferralActive && (
            <span className="w-1 h-1 rounded-full bg-primary mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </NavLink>

        {/* Tutorial */}
        <NavLink
          to="/tutorials"
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer select-none group",
            isTutorialActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div
            className={cn(
              "relative w-11 h-7.5 rounded-full flex items-center justify-center transition-all duration-200",
              isTutorialActive
                ? "bg-primary/15 text-primary shadow-xs"
                : "text-muted-foreground group-hover:text-foreground group-hover:bg-muted/60"
            )}
          >
            <GraduationCap className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
          </div>
          <span
            className={cn(
              "text-[10.5px] tracking-tight leading-none transition-colors",
              isTutorialActive ? "font-extrabold text-primary" : "font-semibold text-muted-foreground"
            )}
          >
            Tutorial
          </span>
          {isTutorialActive && (
            <span className="w-1 h-1 rounded-full bg-primary mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </NavLink>

        {/* More */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer select-none group",
            mobileMenuOpen ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div
            className={cn(
              "relative w-11 h-7.5 rounded-full flex items-center justify-center transition-all duration-200",
              mobileMenuOpen
                ? "bg-primary/15 text-primary shadow-xs"
                : "text-muted-foreground group-hover:text-foreground group-hover:bg-muted/60"
            )}
          >
            <Menu className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
            {(unreadCount ?? 0) > 0 && (
              <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-destructive ring-2 ring-card" />
            )}
          </div>
          <span
            className={cn(
              "text-[10.5px] tracking-tight leading-none transition-colors",
              mobileMenuOpen ? "font-extrabold text-primary" : "font-semibold text-muted-foreground"
            )}
          >
            More
          </span>
          {mobileMenuOpen && (
            <span className="w-1 h-1 rounded-full bg-primary mt-0.5 animate-in fade-in zoom-in duration-200" />
          )}
        </button>
      </div>
    </nav>
  )
}
