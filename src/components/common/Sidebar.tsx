import { NavLink, useLocation } from "react-router-dom"
import {
  LayoutDashboard, Plus, Megaphone, Wallet, ArrowLeftRight,
  BarChart3, Share2, Bell, MessageCircle, Settings,
  ChevronLeft, ChevronRight, HelpCircle, Send
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/stores/uiStore"
import { useAuthStore } from "@/stores/authStore"
import { useCurrentMembership } from "@/hooks/api/useOrganization"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, exact: false },
  { label: "Create Campaign", path: "/campaigns/new", icon: Plus, accent: true },
  { label: "Campaign History", path: "/campaigns", icon: Megaphone, exact: false },
  { label: "Wallet", path: "/wallet", icon: Wallet, exact: false },
  { label: "Transactions", path: "/transactions", icon: ArrowLeftRight, exact: false },
  { label: "Analytics", path: "/analytics", icon: BarChart3, exact: false },
  { label: "Affiliate & Earn", path: "/affiliate", icon: Share2, exact: false },
  { label: "Notifications", path: "/notifications", icon: Bell, exact: false },
  { label: "Support Center", path: "/support", icon: MessageCircle, exact: false },
  { label: "User Settings", path: "/settings", icon: Settings, exact: false },
]

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const { membership } = useCurrentMembership(user?.current_organization_id)
  const { data: unreadCount } = useUnreadNotificationCount()

  const isActive = (path: string, exact = false) => {
    if (exact) return location.pathname === path
    if (path === "/dashboard") return location.pathname === "/dashboard" || location.pathname === "/"
    return location.pathname.startsWith(path)
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full z-40 hidden md:flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out",
        sidebarCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* Logo Header */}
      <div className={cn(
        "flex items-center h-[64px] border-b border-sidebar-border flex-shrink-0 px-4",
        sidebarCollapsed ? "justify-center" : "justify-between",
      )}>
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0 shadow-md shadow-primary/20">
              <span className="text-white font-black text-lg tracking-tight">C</span>
            </div>
            <div>
              <span className="font-heading font-extrabold text-foreground text-base tracking-tight">CampaignHQ</span>
              <span className="block text-[10px] text-primary font-bold uppercase tracking-widest">SaaS Engine</span>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/20">
            <span className="text-white font-black text-lg">C</span>
          </div>
        )}
        {!sidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path, item.exact)
          const Icon = item.icon
          const badge = item.path === "/notifications" ? unreadCount : undefined

          const navLink = (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative",
                active
                  ? "bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/20"
                  : "text-sidebar-foreground/70 hover:bg-brand-surface hover:text-primary",
                item.accent && !active && "text-primary bg-brand-surface/60 font-semibold hover:bg-brand-surface",
                sidebarCollapsed && "justify-center px-0",
              )}
            >
              {/* Icon wrapper */}
              <Icon className={cn(
                "w-4 h-4 flex-shrink-0",
                active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary",
              )} />

              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {!!badge && badge > 0 && (
                    <span className={cn(
                      "flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                      active ? "bg-white text-primary" : "bg-primary text-primary-foreground",
                    )}>
                      {badge}
                    </span>
                  )}
                </>
              )}

              {sidebarCollapsed && !!badge && badge > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
              )}
            </NavLink>
          )

          if (sidebarCollapsed) {
            return (
              <Tooltip key={item.path}>
                <TooltipTrigger>{navLink}</TooltipTrigger>
                <TooltipContent side="right" className="font-semibold text-xs">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            )
          }

          return navLink
        })}

        {/* Community Telegram link as seen in reference */}
        {!sidebarCollapsed && (
          <a
            href="https://t.me"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-info hover:bg-info/10 transition-colors"
          >
            <Send className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 truncate">Join Telegram Channel</span>
          </a>
        )}
      </nav>

      {/* Assistance Card (Ref Image Style with Purple Theme) */}
      {!sidebarCollapsed && (
        <div className="mx-2 mb-3 p-4 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
              <HelpCircle className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs font-bold tracking-wide">Need Assistance?</span>
          </div>
          <p className="text-[11px] text-white/80 mb-3 leading-relaxed">
            Our support team is available 24/7 to help with any campaign or order issues.
          </p>
          <NavLink
            to="/support"
            className="flex items-center justify-center gap-1.5 w-full h-8 rounded-lg bg-white text-primary text-xs font-bold hover:bg-white/90 transition-all shadow"
          >
            Contact Support
          </NavLink>
        </div>
      )}

      {/* Collapse toggle (collapsed state) */}
      {sidebarCollapsed && (
        <div className="flex justify-center pb-3">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* User Section */}
      <div className={cn(
        "border-t border-sidebar-border p-3 flex items-center gap-3 bg-sidebar",
        sidebarCollapsed && "justify-center",
      )}>
        <div className="w-8 h-8 rounded-full bg-brand-surface border border-brand-light flex items-center justify-center flex-shrink-0">
          <span className="text-primary font-bold text-xs">{user?.name ? user.name[0] : "U"}</span>
        </div>
        {!sidebarCollapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-foreground truncate">{user?.name ?? "…"}</p>
            <p className="text-[10px] text-muted-foreground truncate capitalize">
              {membership ? `${membership.role} · Member` : "…"}
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}
