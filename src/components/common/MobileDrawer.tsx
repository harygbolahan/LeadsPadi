import { motion, AnimatePresence } from "framer-motion"
import { NavLink, useLocation } from "react-router-dom"
import {
  X, LayoutDashboard, Plus, Megaphone, Wallet, ArrowLeftRight,
  BarChart3, Share2, Bell, MessageCircle, Settings, Send, HelpCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/stores/uiStore"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"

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

export function MobileDrawer() {
  const { mobileMenuOpen, setMobileMenuOpen } = useUIStore()
  const location = useLocation()
  const { data: unreadCount } = useUnreadNotificationCount()

  const isActive = (path: string, exact = false) => {
    if (exact) return location.pathname === path
    if (path === "/dashboard") return location.pathname === "/dashboard" || location.pathname === "/"
    return location.pathname.startsWith(path)
  }

  return (
    <AnimatePresence>
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer Slide Panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-4/5 max-w-xs bg-sidebar h-full z-10 flex flex-col border-r border-sidebar-border shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between h-[64px] px-5 border-b border-sidebar-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
                  <span className="text-white font-black text-base">C</span>
                </div>
                <span className="font-heading font-extrabold text-foreground text-base">CampaignHQ</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-muted-foreground hover:bg-muted"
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
                      "flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all",
                      active
                        ? "bg-primary text-white shadow-md shadow-primary/20"
                        : "text-sidebar-foreground/70 hover:bg-brand-surface hover:text-primary",
                    )}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {!!badge && badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-white text-primary text-[10px] font-extrabold">
                        {badge}
                      </span>
                    )}
                  </NavLink>
                )
              })}

              <a
                href="https://t.me"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-info hover:bg-info/10 transition-colors"
              >
                <Send className="w-5 h-5" />
                <span>Join Telegram Channel</span>
              </a>
            </nav>

            {/* Assistance Card */}
            <div className="m-3 p-4 rounded-2xl bg-primary text-white space-y-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                <span className="text-xs font-bold">Need Assistance?</span>
              </div>
              <p className="text-[11px] text-white/80">Support team available 24/7.</p>
              <NavLink
                to="/support"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center w-full py-2 bg-white text-primary rounded-xl font-bold text-xs"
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
