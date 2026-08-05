import { useState } from "react"
import { Search, Bell, Sun, Moon, Menu, Wallet, ChevronDown, User, Settings, LogOut, Plus } from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import { mockWallet, mockNotifications } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { NotificationsDrawer } from "@/components/common/NotificationsDrawer"

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/campaigns": "Campaign History",
  "/campaigns/new": "Create Campaign",
  "/wallet": "Wallet",
  "/transactions": "Transactions",
  "/analytics": "Analytics",
  "/affiliate": "Affiliate & Earn",
  "/invoices": "Invoices",
  "/notifications": "Notifications",
  "/support": "Support Center",
  "/settings": "User Settings",
}

export function Header() {
  const { theme, toggleTheme, setMobileMenuOpen, sidebarCollapsed } = useUIStore()
  const location = useLocation()
  const [fundModalOpen, setFundModalOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  const unreadCount = mockNotifications.filter((n) => !n.is_read).length

  const pageTitle =
    Object.entries(PAGE_TITLES).find(([path]) =>
      path === "/" ? location.pathname === "/" : location.pathname.startsWith(path),
    )?.[1] ?? "CampaignHQ"

  return (
    <>
      <header
        className={cn(
          "fixed top-0 right-0 z-30 flex items-center h-[64px] bg-card border-b border-border px-4 sm:px-6 gap-3 transition-all duration-300",
          sidebarCollapsed ? "left-0 md:left-16" : "left-0 md:left-64",
        )}
      >
        {/* Mobile Hamburger Trigger */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="md:hidden p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Page Title */}
        <h1 className="text-base font-bold text-foreground hidden sm:block truncate">{pageTitle}</h1>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Global Search Bar */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search campaigns, orders… (⌘K)"
            className="h-9 pl-9 pr-4 text-xs bg-muted/60 border border-border/60 rounded-xl w-60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-background transition-all placeholder:text-muted-foreground"
          />
        </div>

        {/* Wallet Balance Pill -> Triggers Fund Wallet Modal */}
        <button
          onClick={() => setFundModalOpen(true)}
          className="flex items-center gap-2 h-9 px-3.5 rounded-xl bg-brand-surface border border-brand-light text-primary text-xs font-extrabold hover:bg-brand-light/50 transition-all shadow-sm"
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>{formatCurrency(mockWallet.available_balance)}</span>
          <Plus className="w-3 h-3 text-primary/70 ml-0.5" />
        </button>

        {/* Notifications Bell -> Triggers Notifications Drawer */}
        <button
          onClick={() => setNotifDrawerOpen(true)}
          className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Open notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
          )}
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* User Menu Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 h-9 px-2.5 rounded-xl text-xs font-bold text-foreground hover:bg-muted transition-colors outline-none cursor-pointer">
            <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-primary font-extrabold text-xs">O</span>
            </div>
            <span className="hidden sm:block">Oyekanmi</span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5 shadow-xl">
            <DropdownMenuLabel className="px-3 py-2">
              <p className="font-bold text-foreground text-xs">Oyekanmi Mubarak</p>
              <p className="text-[11px] text-muted-foreground font-normal">oyekanmi@campaignhq.com</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => window.location.href = "/settings"} className="cursor-pointer rounded-xl text-xs font-semibold">
              <User className="w-4 h-4 mr-2 text-primary" /> Profile Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.location.href = "/settings"} className="cursor-pointer rounded-xl text-xs font-semibold">
              <Settings className="w-4 h-4 mr-2 text-primary" /> Account Preferences
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer rounded-xl text-xs font-semibold">
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Interactive Fund Wallet Modal */}
      <FundWalletModal isOpen={fundModalOpen} onClose={() => setFundModalOpen(false)} />

      {/* Slide-over Notifications Drawer */}
      <NotificationsDrawer isOpen={notifDrawerOpen} onClose={() => setNotifDrawerOpen(false)} />
    </>
  )
}
