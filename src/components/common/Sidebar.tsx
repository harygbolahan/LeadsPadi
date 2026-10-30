import { NavLink, useLocation } from "react-router-dom"
import {
  LayoutGrid, Megaphone, Wallet, ArrowLeftRight,
  BarChart3, Share2, GraduationCap, Bell, Headphones, Settings,
  ChevronLeft, ChevronRight, Send
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/stores/uiStore"
import { useAuthStore } from "@/stores/authStore"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { BrandLogo } from "@/components/common/BrandLogo"

const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", exact: false, icon: LayoutGrid },
  { label: "Campaign History", path: "/campaigns", exact: false, icon: Megaphone },
  { label: "Wallet", path: "/wallet", exact: false, icon: Wallet },
  { label: "Transactions", path: "/transactions", exact: false, icon: ArrowLeftRight },
  { label: "Sales Analysis", path: "/analytics", exact: false, icon: BarChart3 },
  { label: "Affiliate & Earn", path: "/affiliate", exact: false, icon: Share2 },
  { label: "Tutorials", path: "/tutorials", exact: false, icon: GraduationCap },
  { label: "Notifications", path: "/notifications", exact: false, icon: Bell },
  { label: "Support Center", path: "/support", exact: false, icon: Headphones },
  { label: "Profile Settings", path: "/settings", exact: false, icon: Settings },
]

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const { data: unreadCount } = useUnreadNotificationCount()

  const isActive = (path: string, exact = false) => {
    if (exact) return location.pathname === path
    if (path === "/dashboard") return location.pathname === "/dashboard" || location.pathname === "/"
    if (path === "/campaigns") return location.pathname === "/campaigns" || (location.pathname.startsWith("/campaigns/") && !location.pathname.startsWith("/campaigns/new"))
    return location.pathname.startsWith(path)
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full z-40 hidden md:flex flex-col bg-sidebar border-r border-sidebar-border/70 transition-all duration-250 ease-in-out font-sans select-none",
        sidebarCollapsed ? "w-18" : "w-64",
      )}
    >
      {/* Brand Header */}
      <div className={cn(
        "flex items-center h-18 border-b border-sidebar-border/60 shrink-0 px-4",
        sidebarCollapsed ? "justify-center" : "justify-between",
      )}>
        {!sidebarCollapsed ? (
          <>
            <NavLink to="/dashboard" className="flex items-center">
              <BrandLogo size="md" />
            </NavLink>
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        ) : (
          <Tooltip>
            <TooltipTrigger
              onClick={toggleSidebar}
              className="p-1 rounded-xl hover:bg-muted transition-colors cursor-pointer"
              aria-label="Expand sidebar"
            >
              <BrandLogo iconOnly size="md" />
            </TooltipTrigger>
            <TooltipContent side="right" className="font-semibold text-xs bg-popover text-popover-foreground border border-border">
              Expand Sidebar
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Navigation List (Clean items without section titles) */}
      <nav className={cn("flex-1 overflow-y-auto py-4 space-y-1.5", sidebarCollapsed ? "px-2" : "px-3")}>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path, item.exact)
          const Icon = item.icon
          const badge = item.path === "/notifications" ? unreadCount : undefined

          const navLink = (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 rounded-2xl text-xs sm:text-[13px] font-semibold transition-all duration-150 group relative",
                sidebarCollapsed ? "w-11 h-11 justify-center mx-auto p-0" : "px-3.5 py-2.5 w-full",
                active
                  ? "bg-primary text-primary-foreground font-bold shadow-sm shadow-primary/25"
                  : "text-slate-600 dark:text-slate-300 hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <Icon className={cn(
                "w-4 h-4 shrink-0 transition-colors",
                active ? "text-primary-foreground" : "text-slate-500 group-hover:text-foreground",
              )} />

              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {!!badge && badge > 0 && (
                    <span className={cn(
                      "flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold",
                      active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
                    )}>
                      {badge}
                    </span>
                  )}
                </>
              )}

              {sidebarCollapsed && !!badge && badge > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-card" />
              )}
            </NavLink>
          )

          if (sidebarCollapsed) {
            return (
              <Tooltip key={item.path}>
                <TooltipTrigger render={<div className="w-full flex justify-center py-0.5" />}>
                  {navLink}
                </TooltipTrigger>
                <TooltipContent side="right" className="font-semibold text-xs bg-popover text-popover-foreground border border-border">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            )
          }

          return navLink
        })}

        {/* Telegram Community Link */}
        <div className="pt-2 border-t border-sidebar-border/60">
          {sidebarCollapsed ? (
            <Tooltip>
              <TooltipTrigger render={<div className="w-full flex justify-center py-0.5" />}>
                <a
                  href="https://t.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-muted/70 transition-colors"
                >
                  <Send className="w-4 h-4 text-primary" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="right" className="font-semibold text-xs bg-popover text-popover-foreground border border-border">
                Join Telegram Community
              </TooltipContent>
            </Tooltip>
          ) : (
            <a
              href="https://t.me"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-muted/70 hover:text-foreground transition-all group"
            >
              <Send className="w-4 h-4 text-primary shrink-0" />
              <span className="flex-1 truncate">Join Telegram Community</span>
            </a>
          )}
        </div>
      </nav>

      {/* Goviraa Vibrant Purple Bottom Assistance Card */}
      {!sidebarCollapsed && (
        <div className="mx-3 mb-3 p-4 rounded-3xl bg-primary text-primary-foreground shadow-md space-y-2.5">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <Headphones className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-white leading-tight">Need Assistance?</h4>
            <p className="text-[11px] text-white/80 mt-1 leading-relaxed">
              Our support team is available 24/7 to help you with any issues.
            </p>
          </div>
          <NavLink
            to="/support"
            className="flex items-center justify-center w-full h-8 rounded-xl bg-white text-primary text-xs font-extrabold hover:bg-white/90 active:scale-98 transition-all shadow-xs"
          >
            Contact Support
          </NavLink>
        </div>
      )}

      {/* Collapse Toggle (when collapsed) */}
      {sidebarCollapsed && (
        <div className="flex justify-center pb-3">
          <Tooltip>
            <TooltipTrigger
              onClick={toggleSidebar}
              className="w-10 h-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="w-5 h-5" />
            </TooltipTrigger>
            <TooltipContent side="right" className="font-semibold text-xs bg-popover text-popover-foreground border border-border">
              Expand Sidebar
            </TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* User Footer Profile */}
      <div className={cn(
        "border-t border-sidebar-border/60 p-3 flex items-center gap-3 bg-sidebar",
        sidebarCollapsed && "justify-center px-2",
      )}>
        <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-xs shrink-0">
          {user?.name ? user.name[0].toUpperCase() : "U"}
        </div>
        {!sidebarCollapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-foreground truncate">{user?.name ?? "Account"}</p>
            <p className="text-[10px] text-muted-foreground truncate">{user?.email ?? ""}</p>
          </div>
        )}
      </div>
    </aside>
  )
}
