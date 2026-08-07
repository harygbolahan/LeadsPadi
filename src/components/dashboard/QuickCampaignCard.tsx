import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, Check, X, ShieldCheck, Zap, Wallet, ArrowRight, AlertTriangle } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import { useWallet } from "@/hooks/api/useWallet"
import { useCampaignTypes, useCreateCampaign, useSubmitCampaign } from "@/hooks/api/useCampaigns"
import { ApiError } from "@/lib/apiClient"
import { cn, centsToAmount, formatCurrency, formatNumber } from "@/lib/utils"
import { QUANTITY_PRESETS } from "@/lib/constants"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { DynamicFieldsForm } from "@/components/campaigns/DynamicFieldsForm"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { Skeleton } from "@/components/ui/skeleton"
import type { CampaignType } from "@/types/campaign"

export function QuickCampaignCard() {
  const navigate = useNavigate()
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const { data: wallet } = useWallet(organizationId)
  const { data: campaignTypes, isLoading: isLoadingTypes } = useCampaignTypes()
  const createCampaign = useCreateCampaign()
  const submitCampaign = useSubmitCampaign()

  const [selectedType, setSelectedType] = useState<CampaignType | null>(null)
  const [name, setName] = useState("")
  const [targetUnits, setTargetUnits] = useState(500)
  const [unitPriceCents, setUnitPriceCents] = useState(0)
  const [fields, setFields] = useState<Record<string, unknown>>({})
  const [searchFilter, setSearchFilter] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ id: string; name: string; launched: boolean } | null>(null)
  const [isFundModalOpen, setIsFundModalOpen] = useState(false)

  const allTypes = useMemo(() => Object.values(campaignTypes ?? {}).flat(), [campaignTypes])
  const filteredTypes = useMemo(
    () => allTypes.filter((t) => t.display_name.toLowerCase().includes(searchFilter.toLowerCase())),
    [allTypes, searchFilter],
  )

  const currency = organization?.currency_code
  const availableBalanceCents = wallet?.available_balance_cents ?? 0
  const budgetCents = targetUnits * unitPriceCents
  const hasFunds = availableBalanceCents >= budgetCents

  const isFormValid =
    !!selectedType &&
    name.trim().length >= 3 &&
    targetUnits >= 1 &&
    unitPriceCents >= selectedType.min_unit_price_cents &&
    unitPriceCents <= selectedType.max_unit_price_cents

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
        setSuccess({ id: campaign.id, name: campaign.name, launched: true })
      } catch (submitErr) {
        // Draft was created successfully even though launch failed (most often
        // insufficient funds) — don't lose the campaign, just report it as saved.
        setSuccess({ id: campaign.id, name: campaign.name, launched: false })
        if (submitErr instanceof ApiError && submitErr.errorCode === "INSUFFICIENT_WALLET_BALANCE") {
          setIsFundModalOpen(true)
        }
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
      <div className="bg-card rounded-2xl sm:rounded-3xl border border-border shadow-sm p-6 sm:p-8 flex flex-col items-center justify-center gap-3 sm:gap-4 min-h-[350px] text-center">
        <div className={cn(
          "w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center animate-bounce",
          success.launched ? "bg-success/10 text-success" : "bg-warning/10 text-warning",
        )}>
          {success.launched ? <Check className="w-7 h-7 sm:w-8 sm:h-8" /> : <Wallet className="w-7 h-7 sm:w-8 sm:h-8" />}
        </div>
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-extrabold text-foreground">
            {success.launched ? "Campaign Launched!" : "Saved as Draft"}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md leading-relaxed">
            {success.launched ? (
              <>
                <span className="font-bold text-foreground">{success.name}</span> was submitted for review and fulfillment has begun.
              </>
            ) : (
              <>
                <span className="font-bold text-foreground">{success.name}</span> was saved as a draft, but couldn't be
                launched yet — top up your wallet and submit it from the campaign page.
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/campaigns/${success.id}`)}
          className="bg-brand-surface border border-brand-light px-3.5 py-2 rounded-xl text-xs font-semibold text-primary flex items-center gap-2 hover:bg-primary hover:text-white transition-colors"
        >
          <ShieldCheck className="w-4 h-4" /> View Campaign <ArrowRight className="w-3.5 h-3.5" />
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
        <FundWalletModal isOpen={isFundModalOpen} onClose={() => setIsFundModalOpen(false)} />
      </div>
    )
  }

  return (
    <>
      <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 shadow-sm p-4 sm:p-7 space-y-5 sm:space-y-6 relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 pb-4">
          <div>
            <h3 className="text-base sm:text-lg font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Quick Campaign Builder</span>
              <Zap className="w-4 h-4 text-primary fill-primary/20" />
            </h3>
            <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
              Launch a campaign in a few clicks
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!selectedType ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">Select Campaign Type</label>
              <span className="text-[10px] font-semibold text-muted-foreground">{filteredTypes.length} available</span>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search campaign type..."
                className="w-full h-9 pl-8 pr-8 text-xs bg-muted/40 border border-border/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all"
              />
              {searchFilter && (
                <button
                  type="button"
                  onClick={() => setSearchFilter("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Grid */}
            {isLoadingTypes ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : filteredTypes.length === 0 ? (
              <div className="text-center text-xs text-muted-foreground py-8">
                No campaign types available right now.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-0.5">
                {filteredTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => handleSelectType(type)}
                    className="flex flex-col gap-1 px-3 py-2.5 rounded-xl border border-border/70 bg-card text-left hover:border-primary/40 hover:bg-muted/40 transition-all group"
                  >
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-lg flex items-center justify-center text-muted-foreground bg-muted/60 flex-shrink-0 group-hover:scale-105 transition-transform">
                        <PlatformIcon platform={type.platform} className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[11px] font-bold text-foreground truncate">{type.display_name}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-primary">
                      {formatCurrency(centsToAmount(type.default_unit_price_cents), currency)} / {type.unit_label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between pb-1">
              <button
                type="button"
                onClick={() => setSelectedType(null)}
                className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Change Type
              </button>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-brand-surface text-primary flex items-center justify-center">
                  <PlatformIcon platform={selectedType.platform} className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-extrabold text-foreground">{selectedType.display_name}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-foreground mb-1.5 block">Campaign Name</label>
              <input
                type="text"
                minLength={3}
                maxLength={255}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all"
              />
            </div>

            <DynamicFieldsForm schema={selectedType.required_fields_schema} values={fields} onChange={handleFieldChange} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-foreground mb-1 block">Target {selectedType.unit_label}s</label>
                <input
                  type="number"
                  min={1}
                  value={targetUnits}
                  onChange={(e) => setTargetUnits(Math.max(1, Number(e.target.value)))}
                  className="w-full h-10 px-3 text-xs bg-muted/50 border border-border/80 rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-foreground mb-1 block">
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
                  className="w-full h-10 px-3 text-xs bg-muted/50 border border-border/80 rounded-xl font-black focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all"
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
                    "flex-1 h-9 text-[11px] font-bold rounded-xl border transition-all",
                    targetUnits === preset
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-muted/40 border-border/70 text-muted-foreground hover:border-primary/50 hover:text-primary",
                  )}
                >
                  {preset >= 1000 ? `${preset / 1000}K` : preset}
                </button>
              ))}
            </div>

            {/* Price Breakdown Widget */}
            <div className="bg-muted/40 border border-border/70 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatNumber(targetUnits)} {selectedType.unit_label}s @ {formatCurrency(centsToAmount(unitPriceCents), currency)}</span>
                <span className="font-bold text-foreground">{formatCurrency(centsToAmount(budgetCents), currency)}</span>
              </div>
              <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-black tracking-wider text-muted-foreground block">TOTAL BUDGET</span>
                  <span className="text-lg sm:text-xl font-black text-primary tracking-tight">{formatCurrency(centsToAmount(budgetCents), currency)}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-semibold text-muted-foreground block">Available Balance</span>
                  <span className={cn("text-xs font-bold flex items-center justify-end gap-1", hasFunds ? "text-success" : "text-destructive")}>
                    <Wallet className="w-3 h-3" />
                    {formatCurrency(centsToAmount(availableBalanceCents), currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit / Action Button */}
            <button
              type="submit"
              disabled={!isFormValid || submitting}
              className={cn(
                "w-full h-12 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all shadow-md",
                hasFunds
                  ? "bg-primary text-white hover:bg-primary/90 active:scale-[0.99] shadow-primary/20"
                  : "bg-warning text-white hover:bg-warning/90 active:scale-[0.99]",
                (submitting || !isFormValid) && "opacity-75 cursor-not-allowed",
              )}
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{createCampaign.isPending ? "Creating…" : "Launching…"}</span>
                </div>
              ) : hasFunds ? (
                <>
                  <span>Launch Campaign Now</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Insufficient Funds — Save as Draft</span>
                  <Wallet className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Fund Wallet Modal trigger if low balance */}
      <FundWalletModal isOpen={isFundModalOpen} onClose={() => setIsFundModalOpen(false)} />
    </>
  )
}
