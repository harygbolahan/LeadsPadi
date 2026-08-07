import { useMemo } from "react"
import { TrendingUp, Activity, DollarSign } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import { useOrganizationStats } from "@/hooks/api/useCampaigns"
import { centsToAmount, formatNumber, formatCurrency } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

function isoDate(date: Date) {
  return date.toISOString().split("T")[0]
}

export function CampaignPerformanceChart() {
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)

  const { from, to } = useMemo(() => {
    const now = new Date()
    const start = new Date(now)
    start.setDate(start.getDate() - 29)
    return { from: isoDate(start), to: isoDate(now) }
  }, [])

  const { data: stats, isLoading } = useOrganizationStats(organizationId, from, to)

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
    <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm sm:text-base font-black text-foreground tracking-tight">Campaign Performance</h3>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Last 30 days, account-wide</p>
        </div>
        <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <TrendingUp className="w-4 h-4" />
        </div>
      </div>

      {/* Stats Summary - Total Engagements & Total Spend only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-muted/40 p-4 rounded-2xl border border-border/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Units Completed
            </span>
            {isLoading ? (
              <Skeleton className="h-6 w-16 rounded-md mt-1" />
            ) : (
              <p className="text-lg sm:text-xl font-black text-foreground mt-0.5">{formatNumber(totalEngagements)}</p>
            )}
          </div>
        </div>

        <div className="bg-muted/40 p-4 rounded-2xl border border-border/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Total Spend
            </span>
            {isLoading ? (
              <Skeleton className="h-6 w-20 rounded-md mt-1" />
            ) : (
              <p className="text-lg sm:text-xl font-black text-foreground mt-0.5">
                {formatCurrency(centsToAmount(totalSpendCents), organization?.currency_code)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
