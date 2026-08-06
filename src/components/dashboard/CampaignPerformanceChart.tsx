import { mockDailyMetrics } from "@/lib/mockData"
import { formatNumber, formatCurrency } from "@/lib/utils"
import { TrendingUp, Activity, DollarSign } from "lucide-react"

export function CampaignPerformanceChart() {
  const totalEngagements = mockDailyMetrics.reduce((sum, d) => sum + d.engagements, 0)
  const totalSpend = mockDailyMetrics.reduce((sum, d) => sum + d.spend, 0)

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm sm:text-base font-black text-foreground tracking-tight">Campaign Performance</h3>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Overall account performance metrics</p>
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
              Total Engagements
            </span>
            <p className="text-lg sm:text-xl font-black text-foreground mt-0.5">{formatNumber(totalEngagements)}</p>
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
            <p className="text-lg sm:text-xl font-black text-foreground mt-0.5">{formatCurrency(totalSpend)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

