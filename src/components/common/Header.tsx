import { useState } from "react"
import { Bell, Sun, Moon, Menu, Wallet, ChevronDown, User, Settings, LogOut, Plus } from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import { useWallet } from "@/hooks/api/useWallet"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"
import { centsToAmount, formatCurrency } from "@/lib/utils"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLocation, useNavigate } from "react-router-dom"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { NotificationsDrawer } from "@/components/common/NotificationsDrawer"

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard Overview",
  "/dashboard": "Dashboard Overview",
  "/campaigns": "Campaign History",
  "/campaigns/new": "Create Campaign",
  "/wallet": "Wallet & Funds",
  "/transactions": "Transaction History",
  "/analytics": "Analytics & Reports",
  "/affiliate": "Affiliate Program",
  "/notifications": "Notifications",
  "/support": "Support & Help Desk",
  "/settings": "Account Settings",
}

export function Header() {
  const { theme, setTheme, toggleSidebar, setMobileMenuOpen } = useUIStore()
  const { user, logout } = useAuthStore()
  const { data: organization } = useOrganization(user?.current_organization_id)
  const { data: wallet } = useWallet(user?.current_organization_id)
  const { data: unreadCount } = useUnreadNotificationCount()
  const location = useLocation()
  const navigate = useNavigate()

  const [fundModalOpen, setFundModalOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)
  const currentTitle =
    PAGE_TITLES[location.pathname] ??
    (location.pathname.startsWith("/campaigns/")
      ? "Campaign Details"
      : location.pathname.startsWith("/support/")
        ? "Support Ticket"
        : "Dashboard")

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  return (
    <>
      <header className="h-[64px] bg-card/80 backdrop-blur-md border-b border-border/80 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30 shadow-xs">
        {/* Left: Mobile Menu Toggle & Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Mobile Menu Button (<768px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted md:hidden transition-colors shrink-0 cursor-pointer"
            aria-label="Open mobile menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop Sidebar Toggle (>=768px) */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted hidden md:flex transition-colors shrink-0 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:block min-w-0">
            <span className="text-base font-extrabold text-foreground truncate block">
              {currentTitle}
            </span>
            {organization && (
              <span className="text-[11px] text-muted-foreground font-semibold truncate block">
                {organization.name}
              </span>
            )}
          </div>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Quick Wallet Pill */}
          <button
            type="button"
            onClick={() => setFundModalOpen(true)}
            className="flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-3 rounded-full bg-brand-surface border border-brand-light text-primary hover:bg-primary hover:text-white transition-all cursor-pointer group shrink-0"
          >
            <Wallet className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-black whitespace-nowrap">
              {wallet ? formatCurrency(centsToAmount(wallet.available_balance_cents), wallet.currency_code) : "—"}
            </span>
            <Plus className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
          </button>

          {/* Notifications Button */}
          <button
            type="button"
            onClick={() => setNotifDrawerOpen(true)}
            className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {!!unreadCount && unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-card" />
            )}
          </button>

          {/* Theme Mode Toggle */}
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Menu Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 sm:gap-2 h-9 px-2 sm:px-2.5 rounded-xl text-xs font-bold text-foreground hover:bg-muted transition-colors outline-none cursor-pointer shrink-0">
              <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <span className="text-primary font-extrabold text-xs">{user?.name ? user.name[0] : "U"}</span>
              </div>
              <span className="hidden sm:block truncate max-w-[100px]">{user?.name?.split(" ")[0] || "User"}</span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5 shadow-xl">
              <DropdownMenuLabel className="px-3 py-2">
                <p className="font-bold text-foreground text-xs">{user?.name || "Oyekanmi Mubarak"}</p>
                <p className="text-[11px] text-muted-foreground font-normal truncate">{user?.email || "mubarak@campaignhq.com"}</p>
                {organization && (
                  <p className="text-[11px] text-primary font-bold truncate mt-0.5">{organization.name}</p>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/settings")} className="cursor-pointer rounded-xl text-xs font-semibold">
                <User className="w-4 h-4 mr-2 text-primary" /> Profile Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/settings")} className="cursor-pointer rounded-xl text-xs font-semibold">
                <Settings className="w-4 h-4 mr-2 text-primary" /> Account Preferences
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer rounded-xl text-xs font-semibold">
                <LogOut className="w-4 h-4 mr-2" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Interactive Fund Wallet Modal */}
      <FundWalletModal isOpen={fundModalOpen} onClose={() => setFundModalOpen(false)} />

      {/* Slide-over Notifications Drawer */}
      <NotificationsDrawer isOpen={notifDrawerOpen} onClose={() => setNotifDrawerOpen(false)} />
    </>
  )
}
