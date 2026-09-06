import { useMemo } from "react"
import { NavLink } from "react-router-dom"
import { Plus, ArrowLeftRight, Wallet } from "lucide-react"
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
    <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-7 lg:p-8 shadow-xs space-y-6 w-full">
      {/* Dashboard Overview Header Row */}
      <div className="flex flex-col sm:flex-row justify-between gap-3 border-b border-border/60 pb-5 sm:items-center">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {greeting},{" "}
            <span className="font-extrabold text-foreground">
              {user?.name ?? "there"}
            </span>
            . {runningCampaignsCount} active campaigns currently running.
          </p>
        </div>
      </div>

      {/* Balance & Actions Section (Full width, no nested cramped card) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-1">
        {/* Available Balance */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Wallet className="w-3.5 h-3.5" />
            </div>
            <span>Your Available Balance</span>
          </div>

          {isWalletLoading || !wallet ? (
            <Skeleton className="h-12 w-48 rounded-2xl" />
          ) : (
            <p className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground">
              {formatCurrency(centsToAmount(wallet.available_balance_cents), wallet.currency_code)}
            </p>
          )}

          {wallet?.is_frozen && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-destructive/10 border border-destructive/30 text-destructive mt-1">
              Wallet frozen
            </span>
          )}
        </div>

        {/* 2 Action Buttons (Fund Wallet & History) */}
        <div className="flex items-center gap-3 sm:gap-4 sm:w-auto w-full">
          {/* Fund Wallet Action */}
          <NavLink
            to="/wallet"
            className="flex-1 sm:flex-initial h-12 sm:h-13 px-6 sm:px-8 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-primary/25 active:scale-98 transition-all whitespace-nowrap text-center"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Fund Wallet</span>
          </NavLink>

          {/* History Action */}
          <NavLink
            to="/transactions"
            className="flex-1 sm:flex-initial h-12 sm:h-13 px-6 sm:px-8 rounded-2xl border border-input bg-card hover:bg-muted/70 text-foreground font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-2xs hover:shadow-xs transition-all whitespace-nowrap text-center"
          >
            <ArrowLeftRight className="w-4 h-4 text-muted-foreground shrink-0" />
            <span>History</span>
          </NavLink>
        </div>
      </div>
    </div>
  )
}
