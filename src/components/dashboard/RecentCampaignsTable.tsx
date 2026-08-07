import { useMemo, useState } from "react"
import { NavLink } from "react-router-dom"
import { ExternalLink } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import { useCampaigns } from "@/hooks/api/useCampaigns"
import { centsToAmount, formatCurrency, formatNumber, cn } from "@/lib/utils"
import { CAMPAIGN_STATUS_META, type Campaign } from "@/types/campaign"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { Skeleton } from "@/components/ui/skeleton"

const RUNNING_STATUSES = new Set(["active", "approved", "syncing"])

export function RecentCampaignsTable() {
  const [filter, setFilter] = useState<"all" | "running" | "completed">("all")
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const { data: campaigns, isLoading } = useCampaigns({ per_page: 20 })

  const filteredCampaigns = useMemo(() => {
    const list = campaigns ?? []
    const filtered = list.filter((c: Campaign) => {
      if (filter === "running") return RUNNING_STATUSES.has(c.status)
      if (filter === "completed") return c.status === "completed"
      return true
    })
    return filtered.slice(0, 5)
  }, [campaigns, filter])

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 shadow-sm overflow-hidden flex flex-col justify-between h-full space-y-0">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5 border-b border-border/60">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-black text-foreground tracking-tight">Recent Campaigns</h3>
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
          </div>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Campaign status and fulfillment budgets</p>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-2">
          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/40 text-[11px] sm:text-xs">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "all" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("running")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "running" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Running
            </button>
            <button
              type="button"
              onClick={() => setFilter("completed")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "completed" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Done
            </button>
          </div>

          <NavLink
            to="/campaigns"
            className="text-[11px] sm:text-xs font-bold text-primary hover:underline flex items-center gap-1 whitespace-nowrap"
          >
            View all <ExternalLink className="w-3.5 h-3.5" />
          </NavLink>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="divide-y divide-border/60">
        {isLoading ? (
          <div className="p-4 sm:p-6 space-y-3">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            {filter === "all" ? "No campaigns yet — create your first one to see it here." : `No campaigns matching "${filter}" status.`}
          </div>
        ) : (
          filteredCampaigns.map((campaign) => {
            const status = CAMPAIGN_STATUS_META[campaign.status]
            const target = campaign.target_units ?? 0
            const progress = target > 0
              ? Math.min(100, Math.round((campaign.completed_units / target) * 100))
              : 0

            return (
              <div
                key={campaign.id}
                className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 hover:bg-muted/30 transition-colors group"
              >
                {/* Platform icon */}
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-brand-surface text-primary flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <PlatformIcon platform={campaign.campaign_type.platform} className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>

                {/* Campaign Info & Progress Bar */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-extrabold text-foreground truncate">{campaign.name}</p>
                    <Badge className={cn("text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 border-0 rounded-md flex-shrink-0", status.bg, status.color)}>
                      {status.label}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    <Progress value={progress} className="flex-1 h-1.5 sm:h-2 rounded-full" />
                    <span className="text-[10px] sm:text-[11px] font-bold text-muted-foreground whitespace-nowrap">
                      {formatNumber(campaign.completed_units)}/{formatNumber(target)} ({progress}%)
                    </span>
                  </div>
                </div>

                {/* Budget (Desktop & Tablet) */}
                <div className="text-right flex-shrink-0 hidden md:block">
                  <p className="text-xs sm:text-sm font-black text-foreground">
                    {formatCurrency(centsToAmount(campaign.budget_cents), organization?.currency_code)}
                  </p>
                  <p className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{campaign.campaign_type.platform}</p>
                </div>

                {/* Action Link */}
                <NavLink
                  to={`/campaigns/${campaign.id}`}
                  className="p-1.5 sm:p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-brand-surface transition-colors flex-shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </NavLink>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
