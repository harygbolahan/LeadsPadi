import { useMemo, useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { ExternalLink } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useCampaigns } from "@/hooks/api/useCampaigns"
import { centsToAmount, formatCurrency, formatNumber, cn } from "@/lib/utils"
import { CAMPAIGN_STATUS_META, type Campaign } from "@/types/campaign"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { PlatformIcon } from "@/components/common/PlatformIcon"

const RUNNING_STATUSES = new Set(["active", "approved", "syncing"])

export function RecentCampaignsTable() {
  const [filter, setFilter] = useState<"all" | "running" | "completed">("all")
  const navigate = useNavigate()
  const currency = useAuthStore((state) => state.user?.currency_code)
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
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col justify-between h-full">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-border">
        <div>
          <h3 className="text-base font-bold text-foreground tracking-tight">Recent Campaigns</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Campaign status and fulfillment budgets</p>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-2">
          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg border border-border text-xs">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "px-2.5 py-1 font-semibold rounded-md transition-colors",
                filter === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("running")}
              className={cn(
                "px-2.5 py-1 font-semibold rounded-md transition-colors",
                filter === "running" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Running
            </button>
            <button
              type="button"
              onClick={() => setFilter("completed")}
              className={cn(
                "px-2.5 py-1 font-semibold rounded-md transition-colors",
                filter === "completed" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Done
            </button>
          </div>

          <NavLink
            to="/campaigns"
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 whitespace-nowrap"
          >
            View all <ExternalLink className="w-3.5 h-3.5" />
          </NavLink>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="divide-y divide-border">
        {isLoading ? (
          <div className="p-5 space-y-3">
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
                onClick={() => navigate(`/campaigns/${campaign.id}`)}
                className="flex items-center gap-3 sm:gap-4 px-5 py-3.5 hover:bg-muted/40 transition-colors group cursor-pointer"
              >
                {/* Platform icon */}
                <div className="w-9 h-9 rounded-xl bg-muted text-primary flex items-center justify-center flex-shrink-0">
                  <PlatformIcon platform={campaign.campaign_type.platform?.slug ?? ""} className="w-4 h-4" />
                </div>

                {/* Campaign Info & Progress Bar */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">{campaign.name}</p>
                    <Badge className={cn("text-[10px] font-bold px-2 py-0.5 border-0 rounded-md flex-shrink-0", status.bg, status.color)}>
                      {status.label}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    <Progress value={progress} className="flex-1 h-1.5 rounded-full" />
                    <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
                      {formatNumber(campaign.completed_units)}/{formatNumber(target)} ({progress}%)
                    </span>
                  </div>
                </div>

                {/* Budget (Desktop & Tablet) */}
                <div className="text-right flex-shrink-0 hidden md:block">
                  <p className="text-xs sm:text-sm font-bold text-foreground">
                    {formatCurrency(centsToAmount(campaign.budget_cents), currency)}
                  </p>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{campaign.campaign_type.platform?.name ?? ""}</p>
                </div>

                {/* Action Link Icon */}
                <div className="p-1.5 rounded-lg text-muted-foreground group-hover:text-primary group-hover:bg-muted transition-colors flex-shrink-0">
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
