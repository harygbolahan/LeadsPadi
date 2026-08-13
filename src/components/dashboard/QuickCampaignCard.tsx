import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, Check, X, ShieldCheck, Zap, ArrowRight, AlertTriangle, ChevronDown, Wallet } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useCampaignTypes, useCreateCampaign, useSubmitCampaign } from "@/hooks/api/useCampaigns"
import { useWallet } from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { cn, centsToAmount, formatCurrency } from "@/lib/utils"
import { SUBMIT_ERROR_MESSAGES } from "@/lib/campaignMessages"
import { QUANTITY_PRESETS } from "@/lib/constants"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { DynamicFieldsForm } from "@/components/campaigns/DynamicFieldsForm"
import { ServicePickerModal } from "@/components/campaigns/ServicePickerModal"
import { PlatformFilterRow } from "@/components/campaigns/PlatformFilterRow"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { Skeleton } from "@/components/ui/skeleton"
import type { CampaignType } from "@/types/campaign"

export function QuickCampaignCard() {
  const navigate = useNavigate()
  const currency = useAuthStore((state) => state.user?.currency_code)
  const { data: campaignTypes, isLoading: isLoadingTypes } = useCampaignTypes()
  const { data: wallet } = useWallet()
  const createCampaign = useCreateCampaign()
  const submitCampaign = useSubmitCampaign()

  const [selectedType, setSelectedType] = useState<CampaignType | null>(null)
  const [name, setName] = useState("")
  const [targetUnits, setTargetUnits] = useState(500)
  const [unitPriceCents, setUnitPriceCents] = useState(0)
  const [fields, setFields] = useState<Record<string, unknown>>({})
  const [searchFilter, setSearchFilter] = useState("")
  const [activePlatform, setActivePlatform] = useState("all")
  const [pickerOpen, setPickerOpen] = useState(false)
  const [fundModalOpen, setFundModalOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ id: string; name: string; draftReason?: string } | null>(null)

  const platformKeys = useMemo(() => Object.keys(campaignTypes ?? {}), [campaignTypes])
  const allTypes = useMemo(() => Object.values(campaignTypes ?? {}).flat(), [campaignTypes])
  const filteredTypes = useMemo(() => {
    let list = activePlatform === "all" ? allTypes : campaignTypes?.[activePlatform] ?? []
    const q = searchFilter.trim().toLowerCase()
    if (q) list = list.filter((t) => t.display_name.toLowerCase().includes(q))
    return list
  }, [activePlatform, allTypes, campaignTypes, searchFilter])

  const budgetCents = targetUnits * unitPriceCents
  const hasInsufficientFunds = !!wallet && budgetCents > wallet.available_balance_cents

  const nameValid = name.trim().length >= 3
  const targetUnitsValid = targetUnits >= 1

  const isFormValid = !!selectedType && nameValid && targetUnitsValid

  const handleSelectType = (type: CampaignType) => {
    setSelectedType(type)
    setUnitPriceCents(type.default_unit_price_cents)
    setFields({})
    setName(type.display_name)
    setError(null)
  }

  const handleFieldChange = (key: string, value: unknown) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const resetForm = () => {
    setSelectedType(null)
    setName("")
    setTargetUnits(500)
    setUnitPriceCents(0)
    setFields({})
    setSearchFilter("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedType || !isFormValid) return
    setError(null)

    try {
      const campaign = await createCampaign.mutateAsync({
        campaign_type_id: selectedType.id,
        name: name.trim(),
        target_units: targetUnits,
        unit_price_cents: unitPriceCents,
        fields,
      })

      try {
        await submitCampaign.mutateAsync(campaign.id)
        setSuccess({ id: campaign.id, name: campaign.name })
      } catch (submitErr) {
        setSuccess({
          id: campaign.id,
          name: campaign.name,
          draftReason:
            submitErr instanceof ApiError
              ? (SUBMIT_ERROR_MESSAGES[submitErr.errorCode ?? ""] ?? submitErr.message)
              : "Couldn't be submitted for review yet.",
        })
      }
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "CAMPAIGN_TYPE_DISABLED") {
        setError("This campaign type was just disabled and can no longer be used. Pick a different type.")
      } else if (err instanceof ApiError && err.errors) {
        setError(Object.values(err.errors).flat()[0] ?? err.message)
      } else if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError("Something went wrong creating the campaign. Please try again.")
      }
    }
  }

  const submitting = createCampaign.isPending || submitCampaign.isPending

  if (success) {
    return (
      <div className="bg-card rounded-2xl border border-border shadow-sm p-6 sm:p-8 flex flex-col items-center justify-center gap-4 min-h-[350px] text-center">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Check className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-foreground">
            {success.draftReason ? "Campaign Saved" : "Campaign Submitted"}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md leading-relaxed">
            {success.draftReason ? (
              <>
                <span className="font-bold text-foreground">{success.name}</span> was saved, but couldn't be
                submitted yet: {success.draftReason} Finish it from the campaign page.
              </>
            ) : (
              <>
                <span className="font-bold text-foreground">{success.name}</span> was submitted for review.
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/campaigns/${success.id}`)}
          className="bg-muted border border-border px-4 py-2 rounded-xl text-xs font-semibold text-foreground flex items-center gap-2 hover:bg-muted/80 transition-colors"
        >
          <ShieldCheck className="w-4 h-4 text-primary" /> View Campaign <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setSuccess(null)
            resetForm()
          }}
          className="text-[11px] font-semibold text-muted-foreground hover:text-foreground"
        >
          Start another campaign
        </button>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-5 sm:p-7 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/80 pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-foreground tracking-tight flex items-center gap-2">
            <span>Quick Campaign Builder</span>
            <Zap className="w-4 h-4 text-primary" />
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Select a service and set up your campaign in seconds
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!selectedType ? (
        <div className="space-y-3">
          {isLoadingTypes ? (
            <div className="space-y-2">
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ) : (
            <>
              <PlatformFilterRow platforms={platformKeys} active={activePlatform} onChange={setActivePlatform} />

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search campaign type..."
                  className="w-full h-10 pl-9 pr-9 text-xs bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors"
                />
                {searchFilter && (
                  <button
                    type="button"
                    onClick={() => setSearchFilter("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full h-12 px-4 flex items-center gap-2.5 text-left bg-muted/50 border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring hover:border-primary/50 transition-colors"
              >
                <span className="text-xs font-semibold text-foreground flex-1">
                  Choose a service... <span className="text-[11px] text-muted-foreground">({filteredTypes.length} available)</span>
                </span>
                <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
              </button>

              <ServicePickerModal
                open={pickerOpen}
                onOpenChange={setPickerOpen}
                types={filteredTypes}
                selectedTypeId={null}
                currency={currency}
                onSelect={handleSelectType}
              />
            </>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between pb-1">
            <button
              type="button"
              onClick={() => setSelectedType(null)}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors"
            >
              <X className="w-3.5 h-3.5" /> Change Type
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-muted text-primary flex items-center justify-center">
                <PlatformIcon platform={selectedType.platform} className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-foreground">{selectedType.display_name}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground mb-1 block">Campaign Name</label>
            <input
              type="text"
              minLength={3}
              maxLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3.5 text-xs bg-background border border-input rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
            />
            {!nameValid && name.length > 0 && (
              <p className="text-[11px] text-destructive font-semibold mt-1">Name must be at least 3 characters.</p>
            )}
          </div>

          <DynamicFieldsForm schema={selectedType.required_fields_schema} values={fields} onChange={handleFieldChange} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">Target {selectedType.unit_label}s</label>
              <input
                type="number"
                min={1}
                value={targetUnits}
                onChange={(e) => setTargetUnits(Math.max(1, Number(e.target.value)))}
                className="w-full h-10 px-3 text-xs bg-background border border-input rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              />
              {!targetUnitsValid && (
                <p className="text-[11px] text-destructive font-semibold mt-1">Must be at least 1.</p>
              )}
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">
                Unit Price ({formatCurrency(centsToAmount(selectedType.min_unit_price_cents), currency)}–
                {formatCurrency(centsToAmount(selectedType.max_unit_price_cents), currency)})
              </label>
              <input
                type="number"
                min={centsToAmount(selectedType.min_unit_price_cents)}
                max={centsToAmount(selectedType.max_unit_price_cents)}
                step={0.01}
                value={centsToAmount(unitPriceCents)}
                onChange={(e) => setUnitPriceCents(Math.round(Number(e.target.value) * 100))}
                className="w-full h-10 px-3 text-xs bg-background border border-input rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              />
            </div>
          </div>

          <div className="flex gap-1.5">
            {QUANTITY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTargetUnits(preset)}
                className={cn(
                  "flex-1 h-9 text-[11px] font-semibold rounded-xl border transition-colors",
                  targetUnits === preset
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted/50 border-input text-muted-foreground hover:text-foreground",
                )}
              >
                {preset >= 1000 ? `${preset / 1000}K` : preset}
              </button>
            ))}
          </div>

          {hasInsufficientFunds && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-700 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span>Your wallet balance isn't enough to cover this budget. Fund your wallet to continue.</span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-medium text-[11px]">
                  <span>
                    Budget: <span className="font-bold">{formatCurrency(centsToAmount(budgetCents), currency)}</span>
                  </span>
                  <span>
                    Need:{" "}
                    <span className="font-bold">
                      {formatCurrency(centsToAmount(budgetCents - (wallet?.available_balance_cents ?? 0)), currency)}
                    </span>{" "}
                    more
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          {hasInsufficientFunds ? (
            <button
              type="button"
              onClick={() => setFundModalOpen(true)}
              className="w-full h-11 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              <Wallet className="w-4 h-4" />
              <span>Fund Wallet</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!isFormValid || submitting}
              className={cn(
                "w-full h-11 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm",
                "bg-primary text-primary-foreground hover:bg-primary/90",
                (submitting || !isFormValid) && "opacity-70 cursor-not-allowed",
              )}
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  <span>Creating...</span>
                </div>
              ) : (
                <>
                  <span>Create Campaign</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </form>
      )}

      <FundWalletModal isOpen={fundModalOpen} onClose={() => setFundModalOpen(false)} />
    </div>
  )
}
