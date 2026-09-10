import { useEffect, useMemo, useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import {
  Plus, Search, Megaphone, ExternalLink, Pause, Play, Trash2, XCircle,
  Zap, CreditCard, Award, X, ChevronLeft, ChevronRight, AlertTriangle,
  Layers, Clock, CheckCircle2, AlertCircle,
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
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

const CANCELLABLE = new Set<CampaignStatus>(["pending_review", "approved", "syncing", "sync_failed", "active", "paused"])
const RUNNING = new Set<CampaignStatus>(["active", "approved", "syncing"])

type CategoryFilter = "all" | "active" | "pending" | "completed" | "paused" | "issues"

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string; icon: any; statuses?: CampaignStatus[] }> = [
  { id: "all", label: "All", icon: Layers },
  { id: "active", label: "Active", icon: Zap, statuses: ["active", "approved", "syncing"] },
  { id: "pending", label: "Pending", icon: Clock, statuses: ["pending_review"] },
  { id: "completed", label: "Completed", icon: CheckCircle2, statuses: ["completed"] },
  { id: "paused", label: "Paused", icon: Pause, statuses: ["paused"] },
  // `draft` now means "saved but payment didn't go through" — it belongs with
  // the things that need the advertiser's attention, not with "work in progress".
  { id: "issues", label: "Needs attention", icon: AlertCircle, statuses: ["draft", "sync_failed", "rejected", "cancelled"] },
]

type ConfirmAction = { type: "cancel" | "delete"; campaign: Campaign }

export function CampaignListPage() {
  const currency = useAuthStore((state) => state.user?.currency_code)

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all")
  const [search, setSearch] = useState("")
  const [cursorStack, setCursorStack] = useState<Array<string | undefined>>([undefined])
  const [cursorIndex, setCursorIndex] = useState(0)
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const handleCategoryFilterChange = (nextCategory: CategoryFilter) => {
    setCategoryFilter(nextCategory)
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
    per_page: 25,
    cursor: cursorStack[cursorIndex],
  })

  const cancelCampaign = useCancelCampaign()
  const deleteCampaign = useDeleteCampaign()
  const pauseCampaign = usePauseCampaign()
  const resumeCampaign = useResumeCampaign()

  const activeTabMeta = CATEGORY_TABS.find((t) => t.id === categoryFilter)

  const filtered = useMemo(() => {
    let campaigns = page?.data ?? []
    
    // Category filtering
    if (categoryFilter !== "all" && activeTabMeta?.statuses) {
      const allowed = new Set(activeTabMeta.statuses)
      campaigns = campaigns.filter((c) => allowed.has(c.status))
    }

    // Search filtering
    if (!search.trim()) return campaigns
    const q = search.toLowerCase()
    return campaigns.filter(
      (c) => c.name.toLowerCase().includes(q) || (c.campaign_type.platform?.name ?? "").toLowerCase().includes(q),
    )
  }, [page, categoryFilter, activeTabMeta, search])

  const categoryCounts = useMemo(() => {
    const list = summaryCampaigns ?? []
    const counts: Record<CategoryFilter, number> = {
      all: list.length,
      active: list.filter((c) => RUNNING.has(c.status)).length,
      pending: list.filter((c) => c.status === "pending_review").length,
      completed: list.filter((c) => c.status === "completed").length,
      paused: list.filter((c) => c.status === "paused").length,
      issues: list.filter((c) => c.status === "draft" || c.status === "sync_failed" || c.status === "rejected" || c.status === "cancelled").length,
    }
    return counts
  }, [summaryCampaigns])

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
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-7 font-sans">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-foreground text-background px-4 py-2.5 rounded-2xl text-xs font-bold shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-2">
          {toastMessage}
        </div>
      )}

      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">Campaign History</h1>
            <span className="px-3 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-black border border-primary/20">
              {stats.totalCount} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground font-medium">
            Monitor, control, and track fulfillment performance for all your social marketing campaigns.
          </p>
        </div>

        {/* Action Button: Routes directly to Dashboard order builder section */}
        <NavLink
          to="/dashboard#order-section"
          className="flex items-center gap-2 h-11 px-5 rounded-2xl bg-primary text-primary-foreground font-extrabold text-xs sm:text-sm hover:bg-primary/90 transition-all shadow-md shadow-primary/25 active:scale-98 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Campaign</span>
        </NavLink>
      </motion.div>

      {/* Top Summary Cards Grid (Goviraa 3xl Card Aesthetic) */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Campaigns */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-xs space-y-2 relative overflow-hidden group hover:border-primary/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">Total Campaigns</span>
            <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Megaphone className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{stats.totalCount}</p>
          <p className="text-[11px] text-muted-foreground font-medium">Lifetime marketing orders</p>
        </div>

        {/* Active Running */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-xs space-y-2 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">Active Running</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Zap className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{stats.runningCount}</p>
          <p className="text-[11px] text-muted-foreground font-medium">Currently delivering results</p>
        </div>

        {/* Total Budget */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-xs space-y-2 relative overflow-hidden group hover:border-primary/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">Total Budget</span>
            <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <CreditCard className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            {formatCurrency(centsToAmount(stats.totalBudget), currency)}
          </p>
          <p className="text-[11px] text-muted-foreground font-medium">Allocated across campaigns</p>
        </div>

        {/* Avg Fulfillment */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-xs space-y-2 relative overflow-hidden group hover:border-primary/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">Avg Fulfillment</span>
            <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Award className="w-4.5 h-4.5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{stats.avgProgress}%</p>
          <p className="text-[11px] text-muted-foreground font-medium">Average target completion</p>
        </div>
      </motion.div>

      {/* Tabs + Search Container (Goviraa 3xl Card) */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-xs overflow-hidden">
        {/* Category Filter Tabs */}
        <div className="flex items-center border-b border-border/60 px-4 sm:px-6 overflow-x-auto gap-2 py-3 bg-muted/20">
          {CATEGORY_TABS.map((tab) => {
            const isActive = categoryFilter === tab.id
            const Icon = tab.icon
            const count = categoryCounts[tab.id] ?? 0
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleCategoryFilterChange(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer select-none",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "ml-0.5 px-2 py-0.5 text-[10px] font-black rounded-full",
                    isActive ? "bg-white/20 text-white" : "bg-muted/80 text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-5 sm:px-6 py-3.5 border-b border-border/60">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by campaign name or platform..."
              className="w-full h-11 pl-11 pr-9 text-xs sm:text-sm bg-muted/30 border border-input rounded-2xl focus:outline-none focus:ring-2 focus:ring-ring font-medium text-foreground transition-colors placeholder:text-muted-foreground/60"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-xl"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Megaphone className="w-8 h-8 text-muted-foreground" />}
            heading="No campaigns found"
            subtext={
              search
                ? `No campaigns match "${search}".`
                : categoryFilter === "all"
                  ? "Create your first campaign to start boosting your social media presence."
                  : `No campaigns found under category "${activeTabMeta?.label}".`
            }
            action={
              <NavLink
                to="/dashboard#order-section"
                className="flex items-center gap-2 h-11 px-5 rounded-2xl bg-primary text-primary-foreground text-xs font-extrabold shadow-md shadow-primary/25 hover:bg-primary/90 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Campaign</span>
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
              <div className="min-w-[700px]">
                <div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-3.5 border-b border-border/60 text-[11px] font-extrabold text-muted-foreground uppercase tracking-wider bg-muted/25">
                  <span>Campaign</span>
                  <span className="w-36 text-center">Fulfillment</span>
                  <span className="w-28 text-right">Budget</span>
                  <span className="w-32 text-center">Status</span>
                  <span className="w-28 text-right">Actions</span>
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
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t border-border/60 text-xs font-bold text-muted-foreground bg-muted/15">
              <span>Showing {filtered.length} campaign{filtered.length === 1 ? "" : "s"}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={cursorIndex === 0}
                  className="h-9 px-4 rounded-2xl bg-card border border-input text-xs font-bold disabled:opacity-40 flex items-center gap-1.5 hover:bg-muted/70 transition-all cursor-pointer shadow-2xs"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={!page?.links.next}
                  className="h-9 px-4 rounded-2xl bg-card border border-input text-xs font-bold disabled:opacity-40 flex items-center gap-1.5 hover:bg-muted/70 transition-all cursor-pointer shadow-2xs"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Confirm Dialog */}
      <Dialog open={!!confirmAction} onOpenChange={(open) => !open && (setConfirmAction(null), setConfirmError(null))}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border/80 shadow-2xl">
          <DialogHeader>
            <div className="w-11 h-11 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              {confirmAction?.type === "delete" ? <Trash2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            </div>
            <DialogTitle className="text-lg font-black text-foreground">
              {confirmAction?.type === "delete" ? "Delete Draft Campaign?" : "Cancel Campaign?"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              {confirmAction?.type === "delete" ? (
                <>This permanently deletes <span className="font-bold text-foreground">{confirmAction?.campaign.name}</span>. This action cannot be undone.</>
              ) : (
                <>
                  <span className="font-bold text-foreground">{confirmAction?.campaign.name}</span> will be cancelled and remaining
                  reserved funds returned to your wallet.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {confirmError && (
            <div className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs font-bold text-destructive mt-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{confirmError}</span>
            </div>
          )}

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="flex-1 h-11 rounded-2xl border border-input text-foreground font-bold text-xs hover:bg-muted/70 transition-colors"
            >
              Keep Campaign
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={cancelCampaign.isPending || deleteCampaign.isPending}
              className="flex-1 h-11 rounded-2xl bg-destructive text-white font-extrabold text-xs shadow-sm hover:bg-destructive/90 transition-colors disabled:opacity-60"
            >
              {cancelCampaign.isPending || deleteCampaign.isPending
                ? "Processing..."
                : confirmAction?.type === "delete" ? "Delete" : "Cancel Campaign"}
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
  const navigate = useNavigate()
  const status = CAMPAIGN_STATUS_META[campaign.status]
  const target = campaign.target_units ?? 0
  const progress = target > 0 ? Math.min(100, Math.round((campaign.completed_units / target) * 100)) : 0

  const actions = (
    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
      {campaign.status === "active" && (
        <button
          type="button"
          onClick={() => onPause(campaign)}
          disabled={isMutating}
          className="p-2 rounded-xl text-muted-foreground hover:text-amber-600 hover:bg-amber-500/10 transition-colors disabled:opacity-50 cursor-pointer"
          title="Pause"
        >
          <Pause className="w-4 h-4" />
        </button>
      )}
      {campaign.status === "paused" && (
        <button
          type="button"
          onClick={() => onResume(campaign)}
          disabled={isMutating}
          className="p-2 rounded-xl text-muted-foreground hover:text-emerald-600 hover:bg-emerald-500/10 transition-colors disabled:opacity-50 cursor-pointer"
          title="Resume"
        >
          <Play className="w-4 h-4" />
        </button>
      )}
      {campaign.status === "draft" && (
        <button
          type="button"
          onClick={() => onDelete(campaign)}
          disabled={isMutating}
          className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50 cursor-pointer"
          title="Delete draft"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
      {CANCELLABLE.has(campaign.status) && (
        <button
          type="button"
          onClick={() => onCancel(campaign)}
          disabled={isMutating}
          className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50 cursor-pointer"
          title="Cancel"
        >
          <XCircle className="w-4 h-4" />
        </button>
      )}
      {!mobile && (
        <div className="p-2 rounded-xl text-muted-foreground group-hover:text-primary transition-colors">
          <ExternalLink className="w-4 h-4" />
        </div>
      )}
    </div>
  )

  if (mobile) {
    return (
      <NavLink to={`/campaigns/${campaign.id}`} className="block p-4 space-y-3 hover:bg-muted/40 transition-colors">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-muted/60 text-primary flex items-center justify-center shrink-0">
              <PlatformIcon platform={campaign.campaign_type.platform?.slug ?? ""} className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-extrabold text-foreground truncate">{campaign.name}</h3>
              <p className="text-[11px] font-medium text-muted-foreground capitalize mt-0.5">
                {campaign.campaign_type.platform?.name ?? ""} · {timeAgo(campaign.created_at)}
              </p>
            </div>
          </div>
          <Badge className={cn("text-[10px] font-bold px-2.5 py-0.5 border-0 rounded-full shrink-0", status.bg, status.color)}>
            {status.label}
          </Badge>
        </div>

        <div className="space-y-1.5 bg-muted/30 p-3 rounded-2xl border border-border/60">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-muted-foreground">Fulfillment</span>
            <span className="text-foreground">{formatNumber(campaign.completed_units)} / {formatNumber(target)} ({progress}%)</span>
          </div>
          <Progress value={progress} className="h-2 rounded-full" />
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Budget</span>
            <p className="font-extrabold text-foreground">{formatCurrency(centsToAmount(campaign.budget_cents), currency)}</p>
          </div>
          {actions}
        </div>
      </NavLink>
    )
  }

  return (
    <div
      onClick={() => navigate(`/campaigns/${campaign.id}`)}
      className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/40 transition-colors group cursor-pointer"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-2xl bg-muted/60 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <PlatformIcon platform={campaign.campaign_type.platform?.slug ?? ""} className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-extrabold text-foreground truncate group-hover:text-primary transition-colors">{campaign.name}</p>
          <p className="text-[11px] font-medium text-muted-foreground mt-0.5 capitalize">
            {campaign.campaign_type.platform?.name ?? ""} · {timeAgo(campaign.created_at)}
          </p>
        </div>
      </div>

      <div className="w-36">
        <div className="flex justify-between text-[11px] font-bold text-muted-foreground mb-1.5">
          <span>{progress}%</span>
          <span>{formatNumber(campaign.completed_units)}/{formatNumber(target)}</span>
        </div>
        <Progress value={progress} className="h-2 rounded-full" />
      </div>

      <div className="w-28 text-right">
        <p className="text-xs sm:text-sm font-extrabold text-foreground">{formatCurrency(centsToAmount(campaign.budget_cents), currency)}</p>
      </div>

      <div className="w-32 flex justify-center">
        <Badge className={cn("text-[11px] font-bold px-3 py-0.5 border-0 rounded-full", status.bg, status.color)}>
          {status.label}
        </Badge>
      </div>

      <div className="w-28 flex items-center justify-end gap-1.5">{actions}</div>
    </div>
  )
}
