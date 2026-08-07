import { useEffect, useMemo, useState } from "react"
import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import {
  Plus, Search, Megaphone, ExternalLink, Pause, Play, Trash2, XCircle,
  Zap, DollarSign, Award, X, ChevronLeft, ChevronRight, AlertTriangle,
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import {
  useCampaigns, useCampaignsList, useCancelCampaign, useDeleteCampaign,
  usePauseCampaign, useResumeCampaign, cursorFromUrl,
} from "@/hooks/api/useCampaigns"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, formatNumber, timeAgo, cn } from "@/lib/utils"
import { CAMPAIGN_STATUS_META, type Campaign, type CampaignStatus } from "@/types/campaign"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/common/EmptyState"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"

const STATUS_TABS: Array<{ id: CampaignStatus | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "draft", label: "Draft" },
  { id: "pending_review", label: "Pending Review" },
  { id: "approved", label: "Approved" },
  { id: "syncing", label: "Syncing" },
  { id: "active", label: "Active" },
  { id: "paused", label: "Paused" },
  { id: "sync_failed", label: "Sync Failed" },
  { id: "completed", label: "Completed" },
  { id: "rejected", label: "Rejected" },
  { id: "cancelled", label: "Cancelled" },
]

const CANCELLABLE = new Set<CampaignStatus>(["pending_review", "approved", "syncing", "sync_failed", "active", "paused"])
const RUNNING = new Set<CampaignStatus>(["active", "approved", "syncing"])

type ConfirmAction = { type: "cancel" | "delete"; campaign: Campaign }

export function CampaignListPage() {
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const currency = organization?.currency_code

  const [statusFilter, setStatusFilter] = useState<CampaignStatus | "all">("all")
  const [search, setSearch] = useState("")
  const [cursorStack, setCursorStack] = useState<Array<string | undefined>>([undefined])
  const [cursorIndex, setCursorIndex] = useState(0)
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const handleStatusFilterChange = (nextStatus: CampaignStatus | "all") => {
    setStatusFilter(nextStatus)
    setCursorStack([undefined])
    setCursorIndex(0)
  }

  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(null), 3000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  const { data: summaryCampaigns } = useCampaigns({ per_page: 100 })
  const { data: page, isLoading } = useCampaignsList({
    per_page: 20,
    status: statusFilter === "all" ? undefined : statusFilter,
    cursor: cursorStack[cursorIndex],
  })

  const cancelCampaign = useCancelCampaign()
  const deleteCampaign = useDeleteCampaign()
  const pauseCampaign = usePauseCampaign()
  const resumeCampaign = useResumeCampaign()

  const filtered = useMemo(() => {
    const campaigns = page?.data ?? []
    if (!search.trim()) return campaigns
    const q = search.toLowerCase()
    return campaigns.filter((c) => c.name.toLowerCase().includes(q) || c.campaign_type.platform.toLowerCase().includes(q))
  }, [page, search])

  const stats = useMemo(() => {
    const list = summaryCampaigns ?? []
    const totalCount = list.length
    const runningCount = list.filter((c) => RUNNING.has(c.status)).length
    const totalBudget = list.reduce((sum, c) => sum + c.budget_cents, 0)
    const avgProgress = totalCount > 0
      ? Math.round(
          list.reduce((sum, c) => sum + ((c.target_units ?? 0) > 0 ? (c.completed_units / (c.target_units as number)) * 100 : 0), 0) /
            totalCount,
        )
      : 0
    return { totalCount, runningCount, totalBudget, avgProgress }
  }, [summaryCampaigns])

  const goNext = () => {
    const next = cursorFromUrl(page?.links.next)
    if (!next) return
    setCursorStack((prev) => [...prev.slice(0, cursorIndex + 1), next])
    setCursorIndex((i) => i + 1)
  }
  const goPrev = () => {
    if (cursorIndex === 0) return
    setCursorIndex((i) => i - 1)
  }

  const handlePause = async (campaign: Campaign) => {
    try {
      await pauseCampaign.mutateAsync(campaign.id)
      setToastMessage(`${campaign.name} paused`)
    } catch (err) {
      setToastMessage(err instanceof ApiError ? err.message : "Couldn't pause that campaign.")
    }
  }

  const handleResume = async (campaign: Campaign) => {
    try {
      await resumeCampaign.mutateAsync(campaign.id)
      setToastMessage(`${campaign.name} resumed`)
    } catch (err) {
      setToastMessage(err instanceof ApiError ? err.message : "Couldn't resume that campaign.")
    }
  }

  const handleConfirm = async () => {
    if (!confirmAction) return
    setConfirmError(null)
    try {
      if (confirmAction.type === "cancel") {
        await cancelCampaign.mutateAsync(confirmAction.campaign.id)
        setToastMessage(`${confirmAction.campaign.name} cancelled`)
      } else {
        await deleteCampaign.mutateAsync(confirmAction.campaign.id)
        setToastMessage(`${confirmAction.campaign.name} deleted`)
      }
      setConfirmAction(null)
    } catch (err) {
      setConfirmError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.")
    }
  }

  const isMutating = pauseCampaign.isPending || resumeCampaign.isPending || cancelCampaign.isPending || deleteCampaign.isPending

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-60 bg-foreground text-background px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg">
          {toastMessage}
        </div>
      )}

      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">Campaign History</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
              {stats.totalCount} Campaigns
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Monitor, manage, and track all your active and completed marketing campaigns
          </p>
        </div>

        <NavLink
          to="/campaigns/new"
          className="flex items-center gap-2 h-11 px-5 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/25 hover:bg-primary/90 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Campaign
        </NavLink>
      </motion.div>

      {/* Top KPI Summary Cards Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <Megaphone className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Campaigns</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{stats.totalCount}</p>
          <p className="text-[11px] text-muted-foreground font-semibold">Lifetime campaigns</p>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-warning">
            <Zap className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Active Running</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{stats.runningCount}</p>
          <p className="text-[11px] text-muted-foreground font-semibold">Live or syncing</p>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-success">
            <DollarSign className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Budget</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            {formatCurrency(centsToAmount(stats.totalBudget), currency)}
          </p>
          <p className="text-[11px] text-muted-foreground font-semibold">Across all campaigns</p>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-accent">
            <Award className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Avg Fulfillment</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{stats.avgProgress}%</p>
          <p className="text-[11px] text-muted-foreground font-semibold">Overall completion rate</p>
        </div>
      </motion.div>

      {/* Tabs + Search Container */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center border-b border-border/60 px-4 sm:px-6 overflow-x-auto">
          <div className="flex items-center gap-1">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleStatusFilterChange(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-4 text-xs font-extrabold border-b-2 whitespace-nowrap transition-all",
                    isActive ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-4 sm:px-6 py-3.5 border-b border-border/60">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search this page by name or platform…"
              className="w-full h-10 pl-10 pr-9 text-xs bg-muted/50 border border-border/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all font-medium"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Megaphone className="w-7 h-7" />}
            heading="No campaigns found"
            subtext={
              search
                ? `No campaigns on this page match "${search}".`
                : statusFilter === "all"
                  ? "Launch your first campaign to start growing your online presence."
                  : `No campaigns with status "${STATUS_TABS.find((t) => t.id === statusFilter)?.label}".`
            }
            action={
              <NavLink to="/campaigns/new" className="flex items-center gap-2 h-9 px-4 rounded-xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20">
                <Plus className="w-4 h-4" /> Create Campaign
              </NavLink>
            }
          />
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="block md:hidden divide-y divide-border/60">
              {filtered.map((campaign) => (
                <CampaignRow
                  key={campaign.id}
                  campaign={campaign}
                  currency={currency}
                  mobile
                  isMutating={isMutating}
                  onPause={handlePause}
                  onResume={handleResume}
                  onCancel={(c) => setConfirmAction({ type: "cancel", campaign: c })}
                  onDelete={(c) => setConfirmAction({ type: "delete", campaign: c })}
                />
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <div className="min-w-205">
                <div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-3 border-b border-border/60 text-[11px] font-black text-muted-foreground uppercase tracking-wider bg-muted/30">
                  <span>Campaign</span>
                  <span className="w-32 text-center">Fulfillment</span>
                  <span className="w-28 text-right">Budget</span>
                  <span className="w-28 text-center">Status</span>
                  <span className="w-32 text-right">Actions</span>
                </div>
                <div className="divide-y divide-border/60">
                  {filtered.map((campaign) => (
                    <CampaignRow
                      key={campaign.id}
                      campaign={campaign}
                      currency={currency}
                      isMutating={isMutating}
                      onPause={handlePause}
                      onResume={handleResume}
                      onCancel={(c) => setConfirmAction({ type: "cancel", campaign: c })}
                      onDelete={(c) => setConfirmAction({ type: "delete", campaign: c })}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Cursor Pagination Footer */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t border-border/60 text-xs font-semibold text-muted-foreground bg-muted/20">
              <span>Showing {filtered.length} campaign{filtered.length === 1 ? "" : "s"}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={cursorIndex === 0}
                  className="h-8 px-3 rounded-xl bg-muted text-xs font-bold disabled:opacity-50 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={!page?.links.next}
                  className="h-8 px-3 rounded-xl bg-muted text-xs font-bold disabled:opacity-50 flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Confirm Dialog */}
      <Dialog open={!!confirmAction} onOpenChange={(open) => !open && (setConfirmAction(null), setConfirmError(null))}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              {confirmAction?.type === "delete" ? <Trash2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            </div>
            <DialogTitle className="text-lg font-black text-foreground">
              {confirmAction?.type === "delete" ? "Delete Draft Campaign?" : "Cancel Campaign?"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              {confirmAction?.type === "delete" ? (
                <>This permanently deletes <span className="font-bold text-foreground">{confirmAction?.campaign.name}</span>. This can't be undone.</>
              ) : (
                <>
                  <span className="font-bold text-foreground">{confirmAction?.campaign.name}</span> will be cancelled and any remaining
                  reserved budget released back to your wallet. Completed units are not refunded.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {confirmError && (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive mt-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{confirmError}</span>
            </div>
          )}

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted"
            >
              Keep Campaign
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={cancelCampaign.isPending || deleteCampaign.isPending}
              className="flex-1 h-11 rounded-xl bg-destructive text-white font-extrabold text-xs shadow-md shadow-destructive/20 hover:bg-destructive/90 disabled:opacity-60"
            >
              {cancelCampaign.isPending || deleteCampaign.isPending
                ? "Processing…"
                : confirmAction?.type === "delete" ? "Yes, Delete" : "Yes, Cancel"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}

interface CampaignRowProps {
  campaign: Campaign
  currency?: string
  mobile?: boolean
  isMutating: boolean
  onPause: (c: Campaign) => void
  onResume: (c: Campaign) => void
  onCancel: (c: Campaign) => void
  onDelete: (c: Campaign) => void
}

function CampaignRow({ campaign, currency, mobile, isMutating, onPause, onResume, onCancel, onDelete }: CampaignRowProps) {
  const status = CAMPAIGN_STATUS_META[campaign.status]
  const target = campaign.target_units ?? 0
  const progress = target > 0 ? Math.min(100, Math.round((campaign.completed_units / target) * 100)) : 0

  const actions = (
    <>
      {campaign.status === "active" && (
        <button
          type="button"
          onClick={() => onPause(campaign)}
          disabled={isMutating}
          className="p-1.5 rounded-xl text-muted-foreground hover:text-warning hover:bg-warning/10 transition-colors disabled:opacity-50"
          title="Pause"
        >
          <Pause className="w-3.5 h-3.5" />
        </button>
      )}
      {campaign.status === "paused" && (
        <button
          type="button"
          onClick={() => onResume(campaign)}
          disabled={isMutating}
          className="p-1.5 rounded-xl text-muted-foreground hover:text-success hover:bg-success/10 transition-colors disabled:opacity-50"
          title="Resume"
        >
          <Play className="w-3.5 h-3.5" />
        </button>
      )}
      {campaign.status === "draft" && (
        <button
          type="button"
          onClick={() => onDelete(campaign)}
          disabled={isMutating}
          className="p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
          title="Delete draft"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
      {CANCELLABLE.has(campaign.status) && (
        <button
          type="button"
          onClick={() => onCancel(campaign)}
          disabled={isMutating}
          className="p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
          title="Cancel"
        >
          <XCircle className="w-3.5 h-3.5" />
        </button>
      )}
      {/* The mobile card itself is already a link to the detail page, so it
          skips this to avoid nesting an <a> inside an <a>. */}
      {!mobile && (
        <NavLink
          to={`/campaigns/${campaign.id}`}
          className="p-1.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-brand-surface transition-colors"
          title="View Details"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </NavLink>
      )}
    </>
  )

  if (mobile) {
    return (
      <NavLink to={`/campaigns/${campaign.id}`} className="block p-4 space-y-3 hover:bg-muted/30 active:bg-muted/50 transition-colors">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-brand-surface text-primary flex items-center justify-center shrink-0">
              <PlatformIcon platform={campaign.campaign_type.platform} className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-extrabold text-foreground truncate">{campaign.name}</h3>
              <p className="text-[10px] font-semibold text-muted-foreground capitalize mt-0.5">
                {campaign.campaign_type.platform} · {timeAgo(campaign.created_at)}
              </p>
            </div>
          </div>
          <Badge className={cn("text-[9px] font-black px-2 py-0.5 border-0 rounded-md shrink-0", status.bg, status.color)}>
            {status.label}
          </Badge>
        </div>

        <div className="space-y-1 bg-muted/30 p-2.5 rounded-xl border border-border/40">
          <div className="flex justify-between text-[10px] font-bold">
            <span className="text-muted-foreground">Fulfillment</span>
            <span className="text-foreground">{formatNumber(campaign.completed_units)} / {formatNumber(target)} ({progress}%)</span>
          </div>
          <Progress value={progress} className="h-1.5 rounded-full" />
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <div>
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Budget</span>
            <p className="font-black text-foreground">{formatCurrency(centsToAmount(campaign.budget_cents), currency)}</p>
          </div>
          <div className="flex items-center gap-1" onClick={(e) => e.preventDefault()}>
            {actions}
          </div>
        </div>
      </NavLink>
    )
  }

  return (
    <div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors group">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <PlatformIcon platform={campaign.campaign_type.platform} className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-extrabold text-foreground truncate">{campaign.name}</p>
          <p className="text-[11px] font-semibold text-muted-foreground mt-0.5 capitalize">
            {campaign.campaign_type.platform} · {timeAgo(campaign.created_at)}
          </p>
        </div>
      </div>

      <div className="w-32">
        <div className="flex justify-between text-[10px] font-bold text-muted-foreground mb-1">
          <span>{progress}%</span>
          <span>{formatNumber(campaign.completed_units)}/{formatNumber(target)}</span>
        </div>
        <Progress value={progress} className="h-2 rounded-full" />
      </div>

      <div className="w-28 text-right">
        <p className="text-xs sm:text-sm font-black text-foreground">{formatCurrency(centsToAmount(campaign.budget_cents), currency)}</p>
      </div>

      <div className="w-28 flex justify-center">
        <Badge className={cn("text-[10px] font-extrabold px-2.5 py-0.5 border-0 rounded-md", status.bg, status.color)}>
          {status.label}
        </Badge>
      </div>

      <div className="w-32 flex items-center justify-end gap-1">{actions}</div>
    </div>
  )
}
