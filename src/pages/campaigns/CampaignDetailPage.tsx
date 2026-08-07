import { useMemo, useRef, useState } from "react"
import { useParams, useNavigate, NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import {
  ArrowLeft, Pause, Play, XCircle, Zap, DollarSign, Calendar, Trash2,
  Clock, TrendingUp, AlertTriangle, Paperclip, Upload, FileImage, File as FileIcon,
  Send, Edit3, PlusCircle, MinusCircle, Activity,
} from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import {
  useCampaign, useUpdateCampaign, useDeleteCampaign, useSubmitCampaign, useCancelCampaign,
  usePauseCampaign, useResumeCampaign, useIncreaseCampaignBudget, useDecreaseCampaignBudget,
  useUploadCampaignAsset, useDeleteCampaignAsset, useCampaignStats,
} from "@/hooks/api/useCampaigns"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, formatNumber, formatDate, cn } from "@/lib/utils"
import { CAMPAIGN_STATUS_META, type CampaignAsset, type CampaignStatus } from "@/types/campaign"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { DynamicFieldsForm } from "@/components/campaigns/DynamicFieldsForm"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"

const CANCELLABLE = new Set<CampaignStatus>(["pending_review", "approved", "syncing", "sync_failed", "active", "paused"])
const BUDGET_ADJUSTABLE = new Set<CampaignStatus>(["active", "paused", "syncing"])
const TERMINAL = new Set<CampaignStatus>(["rejected", "completed", "cancelled"])

const REVIEW_STATUS_META: Record<CampaignAsset["review_status"], { label: string; color: string; bg: string }> = {
  not_required: { label: "Ready", color: "text-success", bg: "bg-success/10" },
  pending: { label: "Pending Review", color: "text-warning", bg: "bg-warning/10" },
  approved: { label: "Approved", color: "text-success", bg: "bg-success/10" },
  rejected: { label: "Rejected", color: "text-destructive", bg: "bg-destructive/10" },
}

const SUBMIT_ERROR_MESSAGES: Record<string, string> = {
  EMAIL_VERIFICATION_REQUIRED: "Verify your email before launching a campaign.",
  BUDGET_BELOW_MINIMUM: "This campaign's budget is below the platform minimum.",
  BUDGET_ABOVE_MAXIMUM: "This campaign's budget exceeds the platform maximum.",
  ASSET_REQUIRED: "This campaign type requires at least one uploaded asset before it can be submitted.",
  ASSET_REVIEW_PENDING: "One or more assets are still pending or rejected review.",
  WALLET_FROZEN: "Your organization's wallet is frozen — contact support.",
  INSUFFICIENT_WALLET_BALANCE: "Insufficient wallet balance to reserve this campaign's budget. Top up your wallet first.",
}

const inputClass =
  "w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return ""
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function CampaignDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const currency = organization?.currency_code

  const { data: campaign, isLoading } = useCampaign(id)
  const updateCampaign = useUpdateCampaign(id ?? "")
  const deleteCampaign = useDeleteCampaign()
  const submitCampaign = useSubmitCampaign()
  const cancelCampaign = useCancelCampaign()
  const pauseCampaign = usePauseCampaign()
  const resumeCampaign = useResumeCampaign()
  const increaseBudget = useIncreaseCampaignBudget()
  const decreaseBudget = useDecreaseCampaignBudget()
  const uploadAsset = useUploadCampaignAsset(id ?? "")
  const deleteAsset = useDeleteCampaignAsset(id ?? "")

  const { from: statsFrom, to: statsTo } = useMemo(() => {
    const now = new Date()
    const start = new Date(now)
    start.setDate(start.getDate() - 29)
    const isoDate = (d: Date) => d.toISOString().split("T")[0]
    return { from: isoDate(start), to: isoDate(now) }
  }, [])
  const { data: campaignStats, isLoading: statsLoading } = useCampaignStats(id, statsFrom, statsTo)
  const statsChartData = useMemo(() => {
    if (!campaignStats) return []
    const points = campaignStats.series.map((day) => ({ date: day.date, units: day.units_completed }))
    if ("completed_units" in campaignStats.today) {
      const lastDate = points.at(-1)?.date
      if (lastDate === statsTo) {
        points[points.length - 1] = { date: statsTo, units: points[points.length - 1].units + campaignStats.today.completed_units }
      } else {
        points.push({ date: statsTo, units: campaignStats.today.completed_units })
      }
    }
    return points
  }, [campaignStats, statsTo])
  const statsHasActivity = statsChartData.some((d) => d.units > 0)

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editForm, setEditForm] = useState<{
    name: string; description: string; target_units: number; unit_price_cents: number
    fields: Record<string, unknown>; starts_at: string; ends_at: string
  } | null>(null)
  const [editError, setEditError] = useState<string | null>(null)
  const [isBudgetOpen, setIsBudgetOpen] = useState(false)
  const [budgetTargetUnits, setBudgetTargetUnits] = useState(0)
  const [budgetError, setBudgetError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [confirmDeleteAsset, setConfirmDeleteAsset] = useState<CampaignAsset | null>(null)

  const notify = (message: string) => {
    setToastMessage(message)
    setTimeout(() => setToastMessage(null), 3500)
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-40 rounded-lg" />
        <Skeleton className="h-48 w-full rounded-3xl" />
        <Skeleton className="h-32 w-full rounded-3xl" />
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
        <p className="text-xl font-bold text-foreground">Campaign not found</p>
        <p className="text-xs text-muted-foreground max-w-sm">The campaign you are looking for does not exist or has been removed.</p>
        <NavLink to="/campaigns" className="text-primary text-xs font-bold hover:underline flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Campaign History
        </NavLink>
      </div>
    )
  }

  const status = CAMPAIGN_STATUS_META[campaign.status]
  const target = campaign.target_units ?? 0
  const progress = target > 0 ? Math.min(100, Math.round((campaign.completed_units / target) * 100)) : 0
  const isFullyEditable = campaign.status === "draft" || campaign.status === "pending_review"
  const isMetadataEditable = !TERMINAL.has(campaign.status)
  const isBudgetAdjustable = BUDGET_ADJUSTABLE.has(campaign.status)

  const openEdit = () => {
    setEditForm({
      name: campaign.name,
      description: campaign.description ?? "",
      target_units: campaign.target_units ?? 0,
      unit_price_cents: campaign.unit_price_cents ?? 0,
      fields: campaign.fields ?? {},
      starts_at: toDatetimeLocal(campaign.starts_at),
      ends_at: toDatetimeLocal(campaign.ends_at),
    })
    setEditError(null)
    setIsEditOpen(true)
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editForm) return
    setEditError(null)
    try {
      await updateCampaign.mutateAsync({
        name: editForm.name,
        description: editForm.description || null,
        ...(isFullyEditable
          ? {
              target_units: editForm.target_units,
              unit_price_cents: editForm.unit_price_cents,
              fields: editForm.fields,
              ...(editForm.starts_at ? { starts_at: new Date(editForm.starts_at).toISOString() } : {}),
              ...(editForm.ends_at ? { ends_at: new Date(editForm.ends_at).toISOString() } : {}),
            }
          : {}),
      })
      setIsEditOpen(false)
      notify("Campaign updated")
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.")
    }
  }

  const handleSubmit = async () => {
    setActionError(null)
    try {
      await submitCampaign.mutateAsync(campaign.id)
      notify("Campaign submitted")
    } catch (err) {
      if (err instanceof ApiError && err.errorCode && SUBMIT_ERROR_MESSAGES[err.errorCode]) {
        setActionError(SUBMIT_ERROR_MESSAGES[err.errorCode])
      } else if (err instanceof ApiError) {
        setActionError(err.message)
      } else {
        setActionError("Couldn't submit this campaign. Please try again.")
      }
    }
  }

  const handleDelete = async () => {
    try {
      await deleteCampaign.mutateAsync(campaign.id)
      navigate("/campaigns")
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Couldn't delete this campaign.")
      setConfirmDelete(false)
    }
  }

  const handleCancel = async () => {
    try {
      await cancelCampaign.mutateAsync(campaign.id)
      setConfirmCancel(false)
      notify("Campaign cancelled")
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Couldn't cancel this campaign.")
      setConfirmCancel(false)
    }
  }

  const handlePause = async () => {
    setActionError(null)
    try {
      await pauseCampaign.mutateAsync(campaign.id)
      notify("Campaign paused")
    } catch (err) {
      setActionError(
        err instanceof ApiError && err.errorCode === "PAUSE_NOT_ENABLED"
          ? "Pausing campaigns isn't enabled on this platform right now."
          : err instanceof ApiError ? err.message : "Couldn't pause this campaign.",
      )
    }
  }

  const handleResume = async () => {
    setActionError(null)
    try {
      await resumeCampaign.mutateAsync(campaign.id)
      notify("Campaign resumed")
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Couldn't resume this campaign.")
    }
  }

  const openBudgetDialog = () => {
    setBudgetTargetUnits(campaign.target_units ?? 0)
    setBudgetError(null)
    setIsBudgetOpen(true)
  }

  const handleBudgetSave = async () => {
    setBudgetError(null)
    const current = campaign.target_units ?? 0
    if (budgetTargetUnits === current) {
      setBudgetError("Enter a different target to increase or decrease the budget.")
      return
    }
    try {
      if (budgetTargetUnits > current) {
        await increaseBudget.mutateAsync({ campaignId: campaign.id, targetUnits: budgetTargetUnits })
      } else {
        await decreaseBudget.mutateAsync({ campaignId: campaign.id, targetUnits: budgetTargetUnits })
      }
      setIsBudgetOpen(false)
      notify("Budget updated")
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "BUDGET_INCREASE_NOT_ENABLED") {
        setBudgetError("Post-launch budget increases aren't enabled on this platform.")
      } else if (err instanceof ApiError && err.errorCode === "BUDGET_BELOW_SPENT") {
        setBudgetError("You can't decrease the budget below what's already been spent.")
      } else if (err instanceof ApiError) {
        setBudgetError(err.message)
      } else {
        setBudgetError("Something went wrong. Please try again.")
      }
    }
  }

  const handleUploadClick = () => fileInputRef.current?.click()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setActionError(null)
    try {
      await uploadAsset.mutateAsync(file)
      notify("Asset uploaded")
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Couldn't upload that file.")
    }
  }

  const handleDeleteAsset = async () => {
    if (!confirmDeleteAsset) return
    try {
      await deleteAsset.mutateAsync(confirmDeleteAsset.id)
      setConfirmDeleteAsset(null)
      notify("Asset removed")
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Couldn't remove that asset.")
      setConfirmDeleteAsset(null)
    }
  }

  const isMutating =
    submitCampaign.isPending || cancelCampaign.isPending || pauseCampaign.isPending || resumeCampaign.isPending

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
      {toastMessage && (
        <div className="fixed top-4 right-4 z-60 bg-foreground text-background px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg">
          {toastMessage}
        </div>
      )}

      <motion.div variants={staggerItem}>
        <NavLink to="/campaigns" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Campaign History
        </NavLink>
      </motion.div>

      {actionError && (
        <motion.div variants={staggerItem} className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </motion.div>
      )}

      {campaign.status === "rejected" && campaign.rejection_reason && (
        <motion.div variants={staggerItem} className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">
          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span><strong>Rejected:</strong> {campaign.rejection_reason}</span>
        </motion.div>
      )}

      {/* Hero Header */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-brand-surface text-primary flex items-center justify-center shrink-0">
              <PlatformIcon platform={campaign.campaign_type.platform} className="w-7 h-7" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={cn("text-xs font-black px-2.5 py-0.5 border-0 rounded-md", status.bg, status.color)}>
                  {status.label}
                </Badge>
                <span className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
                  {campaign.campaign_type.display_name}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight leading-snug">{campaign.name}</h1>
              {campaign.description && <p className="text-xs text-muted-foreground max-w-lg">{campaign.description}</p>}
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-0.5">
                <span className="flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5" /> Created {formatDate(campaign.created_at)}
                </span>
                {campaign.starts_at && (
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5" /> Starts {formatDate(campaign.starts_at)}
                  </span>
                )}
                {campaign.ends_at && (
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5" /> Ends {formatDate(campaign.ends_at)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0">
            {campaign.status === "draft" && (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isMutating}
                className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-white bg-primary rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" /> Submit for Review
              </button>
            )}
            {campaign.status === "active" && (
              <button
                type="button"
                onClick={handlePause}
                disabled={isMutating}
                className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-warning bg-warning/10 rounded-xl hover:bg-warning/20 transition-colors disabled:opacity-50"
              >
                <Pause className="w-4 h-4" /> Pause Campaign
              </button>
            )}
            {campaign.status === "paused" && (
              <button
                type="button"
                onClick={handleResume}
                disabled={isMutating}
                className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-success bg-success/10 rounded-xl hover:bg-success/20 transition-colors disabled:opacity-50"
              >
                <Play className="w-4 h-4" /> Resume Campaign
              </button>
            )}
            {isBudgetAdjustable && (
              <button
                type="button"
                onClick={openBudgetDialog}
                className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-muted-foreground bg-muted/70 rounded-xl hover:bg-muted transition-colors"
              >
                <TrendingUp className="w-4 h-4" /> Adjust Budget
              </button>
            )}
            {isMetadataEditable && (
              <button
                type="button"
                onClick={openEdit}
                className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-muted-foreground bg-muted/70 rounded-xl hover:bg-muted transition-colors"
              >
                <Edit3 className="w-4 h-4" /> Edit
              </button>
            )}
            {campaign.status === "draft" && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-destructive bg-destructive/10 rounded-xl hover:bg-destructive/20 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            )}
            {CANCELLABLE.has(campaign.status) && (
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                disabled={isMutating}
                className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-destructive bg-destructive/10 rounded-xl hover:bg-destructive/20 transition-colors disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" /> Cancel
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-info" /> Fulfillment
            </span>
            <span className="text-xs font-black text-foreground">{progress}%</span>
          </div>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatNumber(campaign.completed_units)}</p>
          <p className="text-xs font-semibold text-muted-foreground">Target: {formatNumber(target)} {campaign.campaign_type.unit_label}s</p>
          <Progress value={progress} className="h-2 rounded-full mt-2" />
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-primary" /> Budget
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(centsToAmount(campaign.budget_cents), currency)}</p>
          <p className="text-xs font-semibold text-muted-foreground">Reserved for this campaign</p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-success" /> Spent
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(centsToAmount(campaign.spent_cents), currency)}</p>
          <p className="text-xs font-semibold text-muted-foreground">Actual spend so far</p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-warning" /> Unit Price
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">
            {campaign.unit_price_cents ? formatCurrency(centsToAmount(campaign.unit_price_cents), currency) : "—"}
          </p>
          <p className="text-xs font-semibold text-muted-foreground">Per {campaign.campaign_type.unit_label}</p>
        </div>
      </motion.div>

      {/* Delivery Trend */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/50">
          <div>
            <h3 className="text-sm font-black text-foreground tracking-tight flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> Delivery Trend
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">Daily units completed, last 30 days</p>
          </div>
        </div>

        {statsLoading ? (
          <Skeleton className="h-[200px] w-full rounded-2xl" />
        ) : !statsHasActivity ? (
          <p className="text-xs text-muted-foreground text-center py-8">No delivery activity yet in this range.</p>
        ) : (
          <div className="w-full min-w-0 overflow-hidden">
            <ResponsiveContainer minWidth={0} width="100%" height={200}>
              <AreaChart data={statsChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="unitsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => val.split("-").slice(1).join("/")}
                />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 16, fontSize: 11, border: "1px solid var(--border)" }}
                  formatter={(value) => [formatNumber(Number(value) || 0), campaign.campaign_type.unit_label]}
                />
                <Area type="monotone" dataKey="units" stroke="#8B5CF6" strokeWidth={2.5} fill="url(#unitsGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </motion.div>

      {/* Campaign Fields */}
      {Object.keys(campaign.fields ?? {}).length > 0 && (
        <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-foreground tracking-tight pb-3 border-b border-border/60">Campaign Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(campaign.fields).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-muted/40 text-xs">
                <span className="text-muted-foreground font-semibold capitalize">{key.replace(/_/g, " ")}</span>
                <span className="font-extrabold text-foreground truncate max-w-[60%] text-right">{String(value)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Assets */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <h3 className="text-sm font-black text-foreground tracking-tight flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-primary" /> Creative Assets
            {campaign.campaign_type.requires_asset && (
              <span className="text-[10px] font-bold text-warning bg-warning/10 px-2 py-0.5 rounded-md">Required</span>
            )}
          </h3>
          {!TERMINAL.has(campaign.status) && (
            <button
              type="button"
              onClick={handleUploadClick}
              disabled={uploadAsset.isPending}
              className="flex items-center gap-1.5 h-8 px-3 rounded-xl bg-primary/10 text-primary font-bold text-[11px] hover:bg-primary/20 transition-colors disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" /> {uploadAsset.isPending ? "Uploading…" : "Upload Asset"}
            </button>
          )}
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
        </div>

        {!campaign.assets || campaign.assets.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">No assets uploaded yet.</p>
        ) : (
          <div className="space-y-2">
            {campaign.assets.map((asset) => {
              const reviewMeta = REVIEW_STATUS_META[asset.review_status]
              return (
                <div key={asset.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-muted/40">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-card border border-border/60 flex items-center justify-center shrink-0 text-muted-foreground">
                      {asset.mime_type.startsWith("image/") ? <FileImage className="w-4 h-4" /> : <FileIcon className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <a href={asset.url} target="_blank" rel="noopener noreferrer" className="text-xs font-extrabold text-foreground hover:text-primary truncate block">
                        {asset.original_name}
                      </a>
                      <p className="text-[11px] text-muted-foreground">{(asset.size_bytes / 1024).toFixed(0)} KB</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={cn("text-[10px] font-black px-2 py-0.5 border-0 rounded-md", reviewMeta.bg, reviewMeta.color)}>
                      {reviewMeta.label}
                    </Badge>
                    {!TERMINAL.has(campaign.status) && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAsset(asset)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        title="Remove asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </motion.div>

      {/* Edit Drawer */}
      <Sheet open={isEditOpen} onOpenChange={setIsEditOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6 overflow-y-auto">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Edit Campaign</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {isFullyEditable
                ? "This campaign is still editable in full."
                : "Only the name and description can change once a campaign is past draft."}
            </SheetDescription>
          </SheetHeader>

          {editForm && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              {editError && (
                <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}

              <div>
                <label htmlFor="edit-name" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Name</label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  minLength={3}
                  maxLength={255}
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => f && { ...f, name: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="edit-description" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Description</label>
                <textarea
                  id="edit-description"
                  rows={3}
                  maxLength={2000}
                  value={editForm.description}
                  onChange={(e) => setEditForm((f) => f && { ...f, description: e.target.value })}
                  className={cn(inputClass, "h-auto py-2.5 resize-none")}
                />
              </div>

              {isFullyEditable && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="edit-target-units" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                        Target {campaign.campaign_type.unit_label}s
                      </label>
                      <input
                        id="edit-target-units"
                        type="number"
                        min={1}
                        value={editForm.target_units}
                        onChange={(e) => setEditForm((f) => f && { ...f, target_units: Number(e.target.value) })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-unit-price" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Unit Price</label>
                      <input
                        id="edit-unit-price"
                        type="number"
                        step={0.01}
                        min={centsToAmount(campaign.campaign_type.min_unit_price_cents)}
                        max={centsToAmount(campaign.campaign_type.max_unit_price_cents)}
                        value={centsToAmount(editForm.unit_price_cents)}
                        onChange={(e) => setEditForm((f) => f && { ...f, unit_price_cents: Math.round(Number(e.target.value) * 100) })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="edit-starts-at" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Start Date</label>
                      <input
                        id="edit-starts-at"
                        type="datetime-local"
                        value={editForm.starts_at}
                        onChange={(e) => setEditForm((f) => f && { ...f, starts_at: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-ends-at" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">End Date</label>
                      <input
                        id="edit-ends-at"
                        type="datetime-local"
                        value={editForm.ends_at}
                        onChange={(e) => setEditForm((f) => f && { ...f, ends_at: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {Object.keys(campaign.campaign_type.required_fields_schema?.properties ?? {}).length > 0 && (
                    <div className="pt-2 border-t border-border/50">
                      <p className="text-xs font-extrabold text-foreground mb-2 uppercase tracking-wider">{campaign.campaign_type.display_name} Details</p>
                      <DynamicFieldsForm
                        schema={campaign.campaign_type.required_fields_schema}
                        values={editForm.fields}
                        onChange={(key, value) => setEditForm((f) => f && { ...f, fields: { ...f.fields, [key]: value } })}
                      />
                    </div>
                  )}
                </>
              )}

              <SheetFooter className="p-0 pt-4 border-t border-border/50 flex flex-row gap-2">
                <button type="button" onClick={() => setIsEditOpen(false)} className="flex-1 h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateCampaign.isPending}
                  className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
                >
                  {updateCampaign.isPending ? "Saving…" : "Save Changes"}
                </button>
              </SheetFooter>
            </form>
          )}
        </SheetContent>
      </Sheet>

      {/* Budget Adjust Dialog */}
      <Dialog open={isBudgetOpen} onOpenChange={setIsBudgetOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-2">
              <TrendingUp className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">Adjust Budget</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              Set a new total target ({campaign.campaign_type.unit_label}s). Increasing reserves more budget from your wallet;
              decreasing releases the excess back.
            </DialogDescription>
          </DialogHeader>

          {budgetError && (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive mt-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{budgetError}</span>
            </div>
          )}

          <div className="space-y-3 mt-2">
            <div>
              <label htmlFor="budget-target-units" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                New Target (current: {formatNumber(campaign.target_units ?? 0)})
              </label>
              <input
                id="budget-target-units"
                type="number"
                min={1}
                value={budgetTargetUnits}
                onChange={(e) => setBudgetTargetUnits(Number(e.target.value))}
                className={inputClass}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 text-xs">
              <span className="text-muted-foreground font-semibold">New Budget</span>
              <span className="font-black text-foreground flex items-center gap-1">
                {budgetTargetUnits > (campaign.target_units ?? 0) ? (
                  <PlusCircle className="w-3.5 h-3.5 text-success" />
                ) : budgetTargetUnits < (campaign.target_units ?? 0) ? (
                  <MinusCircle className="w-3.5 h-3.5 text-warning" />
                ) : null}
                {formatCurrency(centsToAmount(budgetTargetUnits * (campaign.unit_price_cents ?? 0)), currency)}
              </span>
            </div>
          </div>

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button type="button" onClick={() => setIsBudgetOpen(false)} className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBudgetSave}
              disabled={increaseBudget.isPending || decreaseBudget.isPending}
              className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
            >
              {increaseBudget.isPending || decreaseBudget.isPending ? "Saving…" : "Save"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <Trash2 className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">Delete This Draft?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              This permanently deletes <span className="font-bold text-foreground">{campaign.name}</span>. This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button type="button" onClick={() => setConfirmDelete(false)} className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted">
              Keep Draft
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteCampaign.isPending}
              className="flex-1 h-11 rounded-xl bg-destructive text-white font-extrabold text-xs shadow-md shadow-destructive/20 hover:bg-destructive/90 disabled:opacity-60"
            >
              {deleteCampaign.isPending ? "Deleting…" : "Yes, Delete"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Cancel */}
      <Dialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <XCircle className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">Cancel Campaign?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              Remaining reserved budget will be released back to your wallet. Completed units are not refunded.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button type="button" onClick={() => setConfirmCancel(false)} className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted">
              Keep Campaign
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelCampaign.isPending}
              className="flex-1 h-11 rounded-xl bg-destructive text-white font-extrabold text-xs shadow-md shadow-destructive/20 hover:bg-destructive/90 disabled:opacity-60"
            >
              {cancelCampaign.isPending ? "Cancelling…" : "Yes, Cancel"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Asset */}
      <Dialog open={!!confirmDeleteAsset} onOpenChange={(open) => !open && setConfirmDeleteAsset(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <Trash2 className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">Remove Asset?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              <span className="font-bold text-foreground">{confirmDeleteAsset?.original_name}</span> will be removed from this campaign.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button type="button" onClick={() => setConfirmDeleteAsset(null)} className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted">
              Keep Asset
            </button>
            <button
              type="button"
              onClick={handleDeleteAsset}
              disabled={deleteAsset.isPending}
              className="flex-1 h-11 rounded-xl bg-destructive text-white font-extrabold text-xs shadow-md shadow-destructive/20 hover:bg-destructive/90 disabled:opacity-60"
            >
              {deleteAsset.isPending ? "Removing…" : "Yes, Remove"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
