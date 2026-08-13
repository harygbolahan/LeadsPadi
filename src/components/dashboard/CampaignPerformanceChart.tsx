import { useMemo } from "react"
import { TrendingUp, Activity, CreditCard } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useMyCampaignStats } from "@/hooks/api/useCampaigns"
import { centsToAmount, formatNumber, formatCurrency } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

function isoDate(date: Date) {
  return date.toISOString().split("T")[0]
}

export function CampaignPerformanceChart() {
  const currency = useAuthStore((state) => state.user?.currency_code)

  const { from, to } = useMemo(() => {
    const now = new Date()
    const start = new Date(now)
    start.setDate(start.getDate() - 29)
    return { from: isoDate(start), to: isoDate(now) }
  }, [])

  const { data: stats, isLoading } = useMyCampaignStats(from, to)

  const { totalEngagements, totalSpendCents } = useMemo(() => {
    if (!stats) return { totalEngagements: 0, totalSpendCents: 0 }
    let engagements = stats.series.reduce((sum, day) => sum + day.units_completed, 0)
    let spendCents = stats.series.reduce((sum, day) => sum + day.amount_spent_cents, 0)
    if ("completed_units" in stats.today) {
      engagements += stats.today.completed_units
      spendCents += stats.today.spend_cents
    }
    return { totalEngagements: engagements, totalSpendCents: spendCents }
  }, [stats])

  return (
    <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-foreground tracking-tight">Campaign Performance</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Last 30 days, account-wide summary</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          <TrendingUp className="w-4 h-4" />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-muted/50 p-4 rounded-xl border border-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Activity className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Units Completed
            </span>
            {isLoading ? (
              <Skeleton className="h-6 w-16 rounded-md mt-1" />
            ) : (
              <p className="text-lg font-black text-foreground mt-0.5">{formatNumber(totalEngagements)}</p>
            )}
          </div>
        </div>

        <div className="bg-muted/50 p-4 rounded-xl border border-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-muted text-foreground flex items-center justify-center shrink-0">
            <CreditCard className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Total Spend
            </span>
            {isLoading ? (
              <Skeleton className="h-6 w-20 rounded-md mt-1" />
            ) : (
              <p className="text-lg font-black text-foreground mt-0.5">
                {formatCurrency(centsToAmount(totalSpendCents), currency)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
