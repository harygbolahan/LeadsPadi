import { useMemo } from "react"
import { NavLink } from "react-router-dom"
import { Plus, Zap, ArrowLeftRight } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useWallet } from "@/hooks/api/useWallet"
import { useCampaigns } from "@/hooks/api/useCampaigns"
import { centsToAmount, formatCurrency } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

const RUNNING_STATUSES = new Set(["active", "approved", "syncing"])

export function WalletSummaryCard() {
  const user = useAuthStore((state) => state.user)
  const { data: wallet, isLoading: isWalletLoading } = useWallet()
  const { data: campaigns } = useCampaigns({ per_page: 100 })

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
  }, [])

  const runningCampaignsCount = useMemo(
    () => campaigns?.filter((c) => RUNNING_STATUSES.has(c.status)).length ?? 0,
    [campaigns],
  )

  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-sm">
      {/* Dashboard Overview Header Row */}
      <div className="flex flex-col sm:flex-row justify-between gap-3 border-b border-slate-800 pb-5 sm:items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            {greeting},{" "}
            <span className="font-semibold text-white">
              {user?.name ?? "there"}
            </span>
            . {runningCampaignsCount} active campaigns currently running.
          </p>
        </div>
      </div>

      {/* Available Balance Hero */}
      <div className="space-y-1.5 text-center py-2">
        <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Your Available Balance
        </p>
        {isWalletLoading || !wallet ? (
          <div className="flex justify-center py-2">
            <Skeleton className="h-10 w-44 rounded-xl bg-slate-800" />
          </div>
        ) : (
          <p className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
            {formatCurrency(centsToAmount(wallet.available_balance_cents), wallet.currency_code)}
          </p>
        )}
        {wallet?.is_frozen && (
          <span className="inline-block px-3 py-1 rounded-md text-xs font-semibold bg-destructive text-destructive-foreground mt-2">
            Wallet frozen
          </span>
        )}
      </div>

      {/* Clean Action Bar */}
      <div className="grid grid-cols-3 gap-3 pt-2">
        {/* Deposit Action */}
        <NavLink
          to="/wallet"
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 border border-slate-700/80 hover:bg-slate-700/80 transition-colors group"
        >
          <div className="w-10 h-10 rounded-lg bg-slate-700 text-white flex items-center justify-center mb-1.5 group-hover:bg-slate-600 transition-colors">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-slate-200">Deposit</span>
        </NavLink>

        {/* Quick Order Action */}
        <NavLink
          to="/campaigns/new"
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors group"
        >
          <div className="w-10 h-10 rounded-lg bg-white/20 text-white flex items-center justify-center mb-1.5">
            <Zap className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-white">Quick Order</span>
        </NavLink>

        {/* History Action */}
        <NavLink
          to="/transactions"
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 border border-slate-700/80 hover:bg-slate-700/80 transition-colors group"
        >
          <div className="w-10 h-10 rounded-lg bg-slate-700 text-white flex items-center justify-center mb-1.5 group-hover:bg-slate-600 transition-colors">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-slate-200">History</span>
        </NavLink>
      </div>
    </div>
  )
}
