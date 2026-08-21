import { motion, AnimatePresence } from "framer-motion"
import { NavLink, useLocation } from "react-router-dom"
import {
  X, LayoutDashboard, Plus, Megaphone, Wallet, ArrowLeftRight,
  BarChart3, Share2, GraduationCap, Bell, MessageCircle, Settings, Send, HelpCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/stores/uiStore"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"

const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", exact: false, icon: LayoutDashboard },
  { label: "Create Campaign", path: "/campaigns/new", exact: true, icon: Plus },
  { label: "Campaign History", path: "/campaigns", exact: false, icon: Megaphone },
  { label: "Wallet", path: "/wallet", exact: false, icon: Wallet },
  { label: "Transactions", path: "/transactions", exact: false, icon: ArrowLeftRight },
  { label: "Analytics", path: "/analytics", exact: false, icon: BarChart3 },
  { label: "Affiliate & Earn", path: "/affiliate", exact: false, icon: Share2 },
  { label: "Tutorials", path: "/tutorials", exact: false, icon: GraduationCap },
  { label: "Notifications", path: "/notifications", exact: false, icon: Bell },
  { label: "Support Center", path: "/support", exact: false, icon: MessageCircle },
  { label: "User Settings", path: "/settings", exact: false, icon: Settings },
]

export function MobileDrawer() {
  const { mobileMenuOpen, setMobileMenuOpen } = useUIStore()
  const location = useLocation()
  const { data: unreadCount } = useUnreadNotificationCount()

  const isActive = (path: string, exact = false) => {
    if (exact || path === "/campaigns/new") return location.pathname === "/campaigns/new"
    if (path === "/dashboard") return location.pathname === "/dashboard" || location.pathname === "/"
    if (path === "/campaigns") return location.pathname === "/campaigns" || (location.pathname.startsWith("/campaigns/") && !location.pathname.startsWith("/campaigns/new"))
    return location.pathname.startsWith(path)
  }

  return (
    <AnimatePresence>
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex font-sans">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Drawer Slide Panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-4/5 max-w-xs bg-sidebar h-full z-10 flex flex-col border-r border-sidebar-border shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between h-[64px] px-5 border-b border-sidebar-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-base">
                  C
                </div>
                <span className="font-extrabold text-foreground text-base">CampaignHQ</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav list */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.path, item.exact)
                const Icon = item.icon
                const badge = item.path === "/notifications" ? unreadCount : undefined
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                      active
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "text-sidebar-foreground/80 hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {!!badge && badge > 0 && (
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold",
                        active ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
                      )}>
                        {badge}
                      </span>
                    )}
                  </NavLink>
                )
              })}

              <div className="pt-2">
                <a
                  href="https://t.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  <Send className="w-4.5 h-4.5 text-primary" />
                  <span>Join Telegram Community</span>
                </a>
              </div>
            </nav>

            {/* Assistance Card */}
            <div className="m-3 p-4 rounded-xl bg-muted/60 border border-sidebar-border text-foreground space-y-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary" />
                <span className="text-xs font-bold">Need Assistance?</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">Support team is available 24/7.</p>
              <NavLink
                to="/support"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center w-full py-2 bg-primary text-primary-foreground rounded-lg font-semibold text-xs hover:bg-primary/90 transition-colors shadow-xs"
              >
                Contact Support
              </NavLink>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
