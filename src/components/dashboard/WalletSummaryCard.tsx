import { useMemo } from "react"
import { NavLink } from "react-router-dom"
import { Plus, Zap, ArrowLeftRight, Lock, CreditCard, Sparkles, CheckCircle2 } from "lucide-react"
import { mockWallet, mockCampaigns } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export function WalletSummaryCard() {
  const { available_balance, escrow_balance, total_spent } = mockWallet

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
  }, [])

  const runningCampaignsCount = useMemo(() => {
    return mockCampaigns.filter((c) => c.status === "running" || c.status === "approved").length
  }, [])

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 dark:bg-card border-b sm:border border-slate-800 dark:border-border/80 -mt-4 -mx-4 sm:mt-0 sm:mx-0 rounded-b-[28px] sm:rounded-[28px] p-6 sm:p-8 text-white shadow-xl relative overflow-hidden group space-y-6">
      {/* Concentric Circle Graphic Accents */}
      <svg
        className="absolute -right-8 -top-8 w-56 h-56 text-slate-800/40 pointer-events-none"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="150" cy="50" r="35" />
        <circle cx="150" cy="50" r="65" />
        <circle cx="150" cy="50" r="95" />
        <circle cx="150" cy="50" r="125" />
      </svg>

      {/* Embedded Dashboard Overview Header Row */}
      <div className="relative z-10 pb-4 border-b border-slate-800/80 dark:border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white dark:text-foreground tracking-tight flex items-center gap-2">
              <span>Dashboard <span className="text-purple-400 dark:text-primary">Overview</span></span>
            </h1>

          </div>
          <p className="text-xs sm:text-sm text-slate-300 dark:text-muted-foreground mt-0.5">
            {greeting}, <span className="font-semibold text-white dark:text-foreground">Oyekanmi Mubarak</span>. {runningCampaignsCount} active campaigns currently running.
          </p>
        </div>
      </div>

      {/* Top Header Label & Hero Balance */}
      <div className="text-center relative z-10 space-y-1.5 pt-1">
        <p className="text-[10px] sm:text-xs font-bold text-slate-400 dark:text-muted-foreground uppercase tracking-[0.2em]">
          Your Available Balance
        </p>
        <p className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white dark:text-foreground">
          {formatCurrency(available_balance)}
        </p>

        {/* Sub-Metrics Glassmorphic Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1.5">
          <span className="bg-slate-800/70 dark:bg-muted/80 border border-slate-700/60 dark:border-border px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs text-amber-400 font-bold backdrop-blur-xs">
            <Lock className="w-3 h-3 text-amber-400" />
            <span>{formatCurrency(escrow_balance)} Escrow</span>
          </span>
          <span className="bg-slate-800/70 dark:bg-muted/80 border border-slate-700/60 dark:border-border px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs text-slate-300 dark:text-muted-foreground font-bold backdrop-blur-xs">
            <CreditCard className="w-3 h-3 text-slate-400" />
            <span>{formatCurrency(total_spent)} Spent</span>
          </span>
        </div>
      </div>

      {/* Translucent Action Bar */}
      <div className="mt-6 sm:mt-7 bg-slate-800/60 dark:bg-muted/80 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-slate-700/60 dark:border-border/60 flex items-center justify-around relative z-10">
        {/* Deposit Action */}
        <NavLink
          to="/wallet"
          className="flex flex-col items-center gap-1.5 group/btn"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-700/80 dark:bg-card text-white dark:text-foreground flex items-center justify-center group-hover/btn:scale-110 group-hover/btn:bg-slate-600 transition-all shadow-sm">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-[11px] sm:text-xs font-bold text-slate-300 dark:text-foreground group-hover/btn:text-white transition-colors">
            Deposit
          </span>
        </NavLink>

        {/* Quick Order Highlight Action */}
        <NavLink
          to="/campaigns/new"
          className="flex flex-col items-center gap-1.5 group/btn"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-primary text-white flex items-center justify-center group-hover/btn:scale-110 group-hover/btn:bg-primary/90 transition-all shadow-md shadow-primary/40">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          <span className="text-[11px] sm:text-xs font-bold text-purple-300 dark:text-primary transition-colors">
            Quick Order
          </span>
        </NavLink>

        {/* History Action */}
        <NavLink
          to="/transactions"
          className="flex flex-col items-center gap-1.5 group/btn"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-700/80 dark:bg-card text-white dark:text-foreground flex items-center justify-center group-hover/btn:scale-110 group-hover/btn:bg-slate-600 transition-all shadow-sm">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <span className="text-[11px] sm:text-xs font-bold text-slate-300 dark:text-foreground group-hover/btn:text-white transition-colors">
            History
          </span>
        </NavLink>
      </div>
    </div>
  )
}
