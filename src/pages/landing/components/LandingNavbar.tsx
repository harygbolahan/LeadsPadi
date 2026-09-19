import { useState, useEffect } from "react"
import { NavLink } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Sun, Moon, Menu, X, ArrowUpRight, LayoutDashboard } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useUIStore } from "@/stores/uiStore"
import { cn } from "@/lib/utils"

export function LandingNavbar() {
  const { isAuthenticated } = useAuthStore()
  const { theme, setTheme } = useUIStore()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navLinks = [
    { name: "Services", href: "#services" },
    { name: "Platforms", href: "#platforms" },
    { name: "How It Works", href: "#how-it-works" },
    { name: "Calculator", href: "#calculator" },
    { name: "Testimonials", href: "#testimonials" },
    { name: "FAQs", href: "#faqs" },
  ]

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 sm:px-6 lg:px-8",
        scrolled ? "py-3" : "py-5 sm:py-6"
      )}
    >
      <div className="max-w-7xl mx-auto">
        <div
          className={cn(
            "flex items-center justify-between rounded-[30px] px-5 sm:px-7 py-3 transition-all duration-300",
            scrolled
              ? "bg-background/90 backdrop-blur-xl border border-border shadow-lg shadow-black/5 dark:shadow-purple-950/20"
              : "bg-background/80 backdrop-blur-md border border-border/70 shadow-sm"
          )}
        >
          {/* Brand Logo with Solid Colors */}
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-brand text-white flex items-center justify-center font-black text-lg shadow-md shadow-brand/25 group-hover:scale-105 transition-transform">
              C
            </div>
            <span className="text-lg sm:text-xl font-black tracking-tight text-foreground">
              Campaign<span className="text-brand">HQ</span>
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-semibold text-muted-foreground hover:text-brand transition-colors relative py-1"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Right Action Buttons with Solid Colors */}
          <div className="flex items-center gap-3">
            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-10 h-10 rounded-2xl flex items-center justify-center border border-border bg-card hover:bg-muted text-foreground transition-colors cursor-pointer shadow-2xs"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400 transition-transform" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 transition-transform" />
              )}
            </button>

            {isAuthenticated ? (
              <NavLink
                to="/dashboard"
                className="h-10 px-5 rounded-2xl bg-brand text-white font-bold text-sm flex items-center gap-2 shadow-md shadow-brand/25 hover:bg-brand-hover transition-all active:scale-[0.98]"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </NavLink>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <NavLink
                  to="/login"
                  className="h-10 px-4 rounded-2xl text-sm font-semibold text-foreground hover:bg-muted/80 transition-colors flex items-center"
                >
                  Log In
                </NavLink>
                <NavLink
                  to="/register"
                  className="h-10 px-5 rounded-2xl bg-brand text-white font-bold text-sm flex items-center gap-1.5 shadow-md shadow-brand/25 hover:bg-brand-hover transition-all active:scale-[0.98]"
                >
                  <span>Sign Up</span>
                  <ArrowUpRight className="w-4 h-4" />
                </NavLink>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-10 h-10 rounded-2xl flex items-center justify-center border border-border bg-card text-foreground hover:bg-muted lg:hidden transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu with solid colors */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden mt-2 bg-card border border-border rounded-[28px] p-5 shadow-xl shadow-black/10 dark:shadow-purple-950/20"
            >
              <div className="flex flex-col space-y-2">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2.5 rounded-2xl text-sm font-semibold text-foreground hover:bg-brand-surface hover:text-brand transition-colors text-left"
                  >
                    {link.name}
                  </a>
                ))}

                <div className="pt-3 border-t border-border flex flex-col gap-2">
                  {isAuthenticated ? (
                    <NavLink
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full h-11 rounded-2xl bg-brand text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-brand/25"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Go to Dashboard</span>
                    </NavLink>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <NavLink
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="h-11 rounded-2xl border border-border bg-card text-foreground font-semibold text-sm flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        Log In
                      </NavLink>
                      <NavLink
                        to="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="h-11 rounded-2xl bg-brand text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-brand/25"
                      >
                        <span>Sign Up</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </NavLink>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
