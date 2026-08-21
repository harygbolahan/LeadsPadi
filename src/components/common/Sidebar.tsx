import { NavLink, useLocation } from "react-router-dom"
import {
  LayoutDashboard, Plus, Megaphone, Wallet, ArrowLeftRight,
  BarChart3, Bell, MessageCircle, Settings, Share2, GraduationCap,
  ChevronLeft, ChevronRight, HelpCircle, Send
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/stores/uiStore"
import { useAuthStore } from "@/stores/authStore"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const NAV_SECTIONS = [
  {
    title: "Main Menu",
    items: [
      { label: "Dashboard", path: "/dashboard", exact: false, icon: LayoutDashboard },
      { label: "Create Campaign", path: "/campaigns/new", exact: true, icon: Plus },
      { label: "Campaign History", path: "/campaigns", exact: false, icon: Megaphone },
    ],
  },
  {
    title: "Finance & Analytics",
    items: [
      { label: "Wallet", path: "/wallet", exact: false, icon: Wallet },
      { label: "Transactions", path: "/transactions", exact: false, icon: ArrowLeftRight },
      { label: "Analytics", path: "/analytics", exact: false, icon: BarChart3 },
    ],
  },
  {
    title: "Grow",
    items: [
      { label: "Affiliate & Earn", path: "/affiliate", exact: false, icon: Share2 },
      { label: "Tutorials", path: "/tutorials", exact: false, icon: GraduationCap },
    ],
  },
  {
    title: "Account & Support",
    items: [
      { label: "Notifications", path: "/notifications", exact: false, icon: Bell },
      { label: "Support Center", path: "/support", exact: false, icon: MessageCircle },
      { label: "Profile Settings", path: "/settings", exact: false, icon: Settings },
    ],
  },
]

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const { data: unreadCount } = useUnreadNotificationCount()

  const isActive = (path: string, exact = false) => {
    if (exact || path === "/campaigns/new") return location.pathname === "/campaigns/new"
    if (path === "/dashboard") return location.pathname === "/dashboard" || location.pathname === "/"
    if (path === "/campaigns") return location.pathname === "/campaigns" || (location.pathname.startsWith("/campaigns/") && !location.pathname.startsWith("/campaigns/new"))
    return location.pathname.startsWith(path)
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full z-40 hidden md:flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-250 ease-in-out font-sans",
        sidebarCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* Brand Header */}
      <div className={cn(
        "flex items-center h-16 border-b border-sidebar-border shrink-0 px-3",
        sidebarCollapsed ? "justify-center" : "justify-between px-4",
      )}>
        {!sidebarCollapsed ? (
          <>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 font-bold text-lg shadow-sm">
                C
              </div>
              <div>
                <span className="font-extrabold text-foreground text-base tracking-tight block leading-none">CampaignHQ</span>
                <span className="text-[10px] font-semibold text-muted-foreground tracking-wider uppercase">SMM Growth Hub</span>
              </div>
            </div>
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        ) : (
          <Tooltip>
            <TooltipTrigger
              onClick={toggleSidebar}
              className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-sm hover:opacity-90 transition-opacity"
              aria-label="Expand sidebar"
            >
              C
            </TooltipTrigger>
            <TooltipContent side="right" className="font-semibold text-xs bg-popover text-popover-foreground border border-border">
              Expand Sidebar
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Navigation List */}
      <nav className={cn("flex-1 overflow-y-auto py-4 space-y-4", sidebarCollapsed ? "px-2" : "px-2.5 space-y-5")}>
        {NAV_SECTIONS.map((section, idx) => (
          <div key={section.title || idx} className="space-y-1">
            {!sidebarCollapsed && (
              <p className="px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                {section.title}
              </p>
            )}
            {section.items.map((item) => {
              const active = isActive(item.path, item.exact)
              const Icon = item.icon
              const badge = item.path === "/notifications" ? unreadCount : undefined

              const navLink = (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 rounded-xl text-xs sm:text-sm font-medium transition-colors group relative",
                    sidebarCollapsed ? "w-10 h-10 justify-center mx-auto p-0" : "px-3 py-2.5 w-full",
                    active
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-sidebar-foreground/80 hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className={cn(
                    "w-4 h-4 shrink-0",
                    active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground",
                  )} />

                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {!!badge && badge > 0 && (
                        <span className={cn(
                          "flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                          active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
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
          </div>
        ))}

        {/* Community Telegram Link */}
        {!sidebarCollapsed && (
          <div className="pt-2 border-t border-sidebar-border">
            <a
              href="https://t.me"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <Send className="w-4 h-4 text-primary shrink-0" />
              <span className="flex-1 truncate">Join Telegram Community</span>
            </a>
          </div>
        )}
      </nav>

      {/* Support Assistance Card */}
      {!sidebarCollapsed && (
        <div className="mx-2.5 mb-3 p-4 rounded-xl bg-muted/60 border border-sidebar-border text-foreground space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <HelpCircle className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold">24/7 Support</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Need help with your campaign orders or wallet funding? Our local team is ready to assist.
          </p>
          <NavLink
            to="/support"
            className="flex items-center justify-center w-full h-8 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors shadow-xs"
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
              className="w-10 h-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center justify-center"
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
        "border-t border-sidebar-border p-3 flex items-center gap-3 bg-sidebar",
        sidebarCollapsed && "justify-center px-2",
      )}>
        <div className="w-8 h-8 rounded-lg bg-muted text-foreground border border-border flex items-center justify-center font-bold text-xs shrink-0">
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
