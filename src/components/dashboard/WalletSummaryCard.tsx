import { useMemo } from "react"
import { NavLink } from "react-router-dom"
import { Plus, Zap, ArrowLeftRight, Lock, CreditCard } from "lucide-react"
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
    return mockCampaigns.filter(
      (c) => c.status === "running" || c.status === "approved"
    ).length
  }, [])

  return (
    <div className="group relative -mx-4 -mt-4 space-y-6 overflow-hidden rounded-b-[28px] border-b border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 text-white shadow-xl sm:mx-0 sm:mt-0 sm:rounded-[28px] sm:border sm:p-8 dark:border-border/80 dark:bg-card">
      {/* Concentric Circle Graphic Accents */}
      <svg
        className="pointer-events-none absolute -top-8 -right-8 h-56 w-56 text-slate-800/40"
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
      <div className="relative z-10 flex flex-col justify-between gap-2 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center dark:border-border/60">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="flex items-center gap-2 text-xl font-black tracking-tight text-white sm:text-2xl dark:text-foreground">
              <span>
                Dashboard{" "}
                <span className="text-purple-400 dark:text-primary">
                  Overview
                </span>
              </span>
            </h1>
          </div>
          <p className="mt-0.5 text-xs text-slate-300 sm:text-sm dark:text-muted-foreground">
            {greeting},{" "}
            <span className="font-semibold text-white dark:text-foreground">
              Oyekanmi Mubarak
            </span>
            . {runningCampaignsCount} active campaigns currently running.
          </p>
        </div>
      </div>

      {/* Top Header Label & Hero Balance */}
      <div className="relative z-10 space-y-1.5 pt-1 text-center">
        <p className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase sm:text-xs dark:text-muted-foreground">
          Your Available Balance
        </p>
        <p className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl dark:text-foreground">
          {formatCurrency(available_balance)}
        </p>
      </div>

      {/* Translucent Action Bar */}
      <div className="relative z-10 mt-6 flex items-center justify-around rounded-2xl border border-slate-700/60 bg-slate-800/60 p-3 backdrop-blur-md sm:mt-7 sm:p-4 dark:border-border/60 dark:bg-muted/80">
        {/* Deposit Action */}
        <NavLink
          to="/wallet"
          className="group/btn flex flex-col items-center gap-1.5"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-700/80 text-white shadow-sm transition-all group-hover/btn:scale-110 group-hover/btn:bg-slate-600 sm:h-12 sm:w-12 dark:bg-card dark:text-foreground">
            <Plus className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-bold text-slate-300 transition-colors group-hover/btn:text-white sm:text-xs dark:text-foreground">
            Deposit
          </span>
        </NavLink>

        {/* Quick Order Highlight Action */}
        <NavLink
          to="/campaigns/new"
          className="group/btn flex flex-col items-center gap-1.5"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-md shadow-primary/40 transition-all group-hover/btn:scale-110 group-hover/btn:bg-primary/90 sm:h-12 sm:w-12">
            <Zap className="h-5 w-5 fill-white text-white" />
          </div>
          <span className="text-[11px] font-bold text-purple-300 transition-colors sm:text-xs dark:text-primary">
            Quick Order
          </span>
        </NavLink>

        {/* History Action */}
        <NavLink
          to="/transactions"
          className="group/btn flex flex-col items-center gap-1.5"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-700/80 text-white shadow-sm transition-all group-hover/btn:scale-110 group-hover/btn:bg-slate-600 sm:h-12 sm:w-12 dark:bg-card dark:text-foreground">
            <ArrowLeftRight className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-bold text-slate-300 transition-colors group-hover/btn:text-white sm:text-xs dark:text-foreground">
            History
          </span>
        </NavLink>
      </div>
    </div>
  )
}
