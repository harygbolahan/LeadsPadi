import { type ReactNode } from "react"
import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { ShieldCheck, Zap, Wallet, CheckCircle2 } from "lucide-react"

interface AuthLayoutProps {
  title: string
  subtitle: string
  badgeText?: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ title, subtitle, badgeText = "Nigeria SMM Growth Hub", children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans">
      {/* Main Container Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-5xl bg-card border border-border rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Column: Clean Form Section */}
        <div className="lg:col-span-6 xl:col-span-5 p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-6">
          <div>
            {/* Header / Brand Logo */}
            <div className="flex items-center justify-between mb-8">
              <NavLink to="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-sm">
                  C
                </div>
                <div>
                  <span className="font-bold text-base text-foreground tracking-tight block leading-none">CampaignHQ</span>
                  <span className="text-[10px] font-semibold text-muted-foreground tracking-wider uppercase">SMM Growth Hub</span>
                </div>
              </NavLink>
              {badgeText && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold bg-muted text-muted-foreground border border-border">
                  {badgeText}
                </span>
              )}
            </div>

            {/* Title & Subtitle */}
            <div className="space-y-1.5 mb-6">
              <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
                {title}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground leading-normal">
                {subtitle}
              </p>
            </div>

            {/* Main Form Content */}
            <div className="space-y-4">
              {children}
            </div>
          </div>

          {/* Footer Link */}
          {footer && (
            <div className="pt-4 border-t border-border/80 text-center">
              {footer}
            </div>
          )}
        </div>

        {/* Right Column: Clean Professional Banner (Desktop Only) */}
        <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 bg-slate-900 text-slate-100 p-10 xl:p-12 flex-col justify-between relative">
          {/* Top Info Banner */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Verified SMM Provider in Nigeria
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl xl:text-3xl font-extrabold tracking-tight text-white">
                Social Media Marketing Platform for Nigerian Businesses & Agencies
              </h2>
              <p className="text-xs xl:text-sm text-slate-400 leading-relaxed max-w-md">
                Streamline engagement campaigns, automate order fulfillment, and manage your account with instant Naira wallet deposits.
              </p>
            </div>

            {/* Feature List */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-800">
                <Zap className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-white">Instant Automated Processing</h3>
                  <p className="text-[11px] text-slate-400">Campaigns begin processing automatically upon order submission.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-800">
                <Wallet className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-white">Naira (NGN) Direct Wallet Top-Up</h3>
                  <p className="text-[11px] text-slate-400">Support for instant bank transfers and local gateway payments.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-800">
                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-white">Secure Platform Architecture</h3>
                  <p className="text-[11px] text-slate-400">All campaign operations are conducted safely without account passwords.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Trust Metric */}
          <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-white">Trusted Nationwide</p>
              <p className="text-[11px] text-slate-400">Supporting creators, digital marketers, and agency owners across Nigeria</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>High Uptime</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
