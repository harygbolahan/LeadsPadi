import { useState } from "react"
import { Bell, Sun, Moon, Menu, ChevronDown, User, Settings, LogOut } from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import { useAuthStore } from "@/stores/authStore"
import { useUnreadNotificationCount } from "@/hooks/api/useNotifications"

import { BrandLogo } from "@/components/common/BrandLogo"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLocation, useNavigate } from "react-router-dom"
import { NotificationsDrawer } from "@/components/common/NotificationsDrawer"

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard Overview",
  "/dashboard": "Dashboard Overview",
  "/campaigns": "Campaign History",
  "/campaigns/new": "Create Campaign",
  "/analytics": "Analytics & Reports",
  "/affiliate": "Affiliate Program",
  "/tutorials": "Tutorials",
  "/notifications": "Notifications",
  "/support": "Support & Help Desk",
  "/settings": "Account Settings",
}

export function Header() {
  const { theme, setTheme, toggleSidebar, setMobileMenuOpen } = useUIStore()
  const { user, logout } = useAuthStore()
  const { data: unreadCount } = useUnreadNotificationCount()
  const location = useLocation()
  const navigate = useNavigate()

 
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

          {/* Mobile Brand Mark */}
          <div className="flex sm:hidden items-center gap-2 min-w-0">
            <BrandLogo size="sm" />
          </div>

          <div className="hidden sm:block min-w-0">
            <span className="text-base font-extrabold text-foreground truncate block">
              {currentTitle}
            </span>
          </div>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Notifications Button */}
          <button
            type="button"
            onClick={() => setNotifDrawerOpen(true)}
            className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {!!unreadCount && unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary ring-2 ring-card" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-8 px-2.5 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
            aria-label="Toggle theme mode"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <div className="w-5 h-5 rounded-full bg-white/80 flex items-center justify-center shadow-xs">
              {theme === "dark" ? <Moon className="w-3 h-3 text-amber-900 fill-amber-900" /> : <Sun className="w-3 h-3 text-amber-600 fill-amber-500" />}
            </div>
          </button>

          

          {/* User Menu Dropdown with circular outline */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 h-9 pl-1 pr-2 rounded-full border border-primary/30 hover:border-primary/60 transition-colors outline-none cursor-pointer shrink-0">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5 text-primary" />
              </div>
              <ChevronDown className="w-3 h-3 text-muted-foreground shrink-0" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5 shadow-xl">
              <DropdownMenuLabel className="px-3 py-2">
                <p className="font-bold text-foreground text-xs">{user?.name || "Account"}</p>
                <p className="text-[11px] text-muted-foreground font-normal truncate">{user?.email || ""}</p>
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

      {/* Slide-over Notifications Drawer */}
      <NotificationsDrawer isOpen={notifDrawerOpen} onClose={() => setNotifDrawerOpen(false)} />
    </>
  )
}
