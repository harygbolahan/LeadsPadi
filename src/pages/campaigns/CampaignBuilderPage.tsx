import { useMemo, useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, Rocket, ShieldCheck, Wallet, AlertTriangle, Check, ChevronLeft } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import { useWallet } from "@/hooks/api/useWallet"
import { useCampaignTypes, useCreateCampaign } from "@/hooks/api/useCampaigns"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, formatNumber, cn } from "@/lib/utils"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { DynamicFieldsForm } from "@/components/campaigns/DynamicFieldsForm"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { Skeleton } from "@/components/ui/skeleton"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import type { CampaignType } from "@/types/campaign"

export function CampaignBuilderPage() {
  const navigate = useNavigate()
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const { data: wallet } = useWallet(organizationId)
  const { data: campaignTypes, isLoading: isLoadingTypes } = useCampaignTypes()
  const createCampaign = useCreateCampaign()

  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [targetUnits, setTargetUnits] = useState<number>(1000)
  const [unitPrice, setUnitPrice] = useState<number>(0)
  const [fields, setFields] = useState<Record<string, unknown>>({})
  const [startsAt, setStartsAt] = useState("")
  const [endsAt, setEndsAt] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isFundModalOpen, setIsFundModalOpen] = useState(false)

  const platforms = useMemo(() => Object.entries(campaignTypes ?? {}), [campaignTypes])

  const allTypes = useMemo(() => Object.values(campaignTypes ?? {}).flat(), [campaignTypes])
  const selectedType: CampaignType | undefined = useMemo(
    () => allTypes.find((t) => t.id === selectedTypeId),
    [allTypes, selectedTypeId],
  )

  const currency = organization?.currency_code
  const availableBalanceCents = wallet?.available_balance_cents ?? 0
  const budgetCents = targetUnits * unitPrice
  const hasEnoughFunds = availableBalanceCents >= budgetCents

  const handleSelectType = (type: CampaignType) => {
    setSelectedTypeId(type.id)
    setUnitPrice(type.default_unit_price_cents)
    setFields({})
    setName((current) => current || type.display_name)
    setError(null)
  }

  const handleFieldChange = (key: string, value: unknown) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const isFormValid =
    !!selectedType &&
    name.trim().length >= 3 &&
    targetUnits >= 1 &&
    unitPrice >= (selectedType?.min_unit_price_cents ?? 1) &&
    unitPrice <= (selectedType?.max_unit_price_cents ?? Number.MAX_SAFE_INTEGER)

  const handleCreate = async () => {
    if (!selectedType || !isFormValid) return
    setError(null)
    try {
      const campaign = await createCampaign.mutateAsync({
        campaign_type_id: selectedType.id,
        name: name.trim(),
        description: description.trim() || null,
        target_units: targetUnits,
        unit_price_cents: unitPrice,
        fields,
        ...(startsAt ? { starts_at: new Date(startsAt).toISOString() } : {}),
        ...(endsAt ? { ends_at: new Date(endsAt).toISOString() } : {}),
      })
      navigate(`/campaigns/${campaign.id}`)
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

  return (
    <>
      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6 max-w-6xl mx-auto">
        <motion.div variants={staggerItem}>
          <NavLink to="/campaigns" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Campaigns
          </NavLink>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Create Campaign</span>
            <Rocket className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {selectedType ? "Configure your campaign details" : "Choose a campaign type to get started"}
          </p>
        </motion.div>

        {!selectedType ? (
          <motion.div variants={staggerItem} className="space-y-6">
            {isLoadingTypes ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-28 rounded-2xl" />
                ))}
              </div>
            ) : platforms.length === 0 ? (
              <div className="bg-card rounded-3xl border border-border/80 p-10 text-center text-sm text-muted-foreground">
                No campaign types are available right now. Please check back later.
              </div>
            ) : (
              platforms.map(([platform, types]) => (
                <div key={platform} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-brand-surface text-primary flex items-center justify-center">
                      <PlatformIcon platform={platform} className="w-3.5 h-3.5" />
                    </div>
                    <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider">{platform}</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {types.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => handleSelectType(type)}
                        className="bg-card rounded-2xl border border-border/80 p-4 text-left hover:border-primary/50 hover:shadow-md transition-all group"
                      >
                        <h4 className="text-xs font-black text-foreground group-hover:text-primary transition-colors">
                          {type.display_name}
                        </h4>
                        {type.description && (
                          <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{type.description}</p>
                        )}
                        <p className="text-[11px] font-bold text-primary mt-2">
                          {formatCurrency(centsToAmount(type.default_unit_price_cents), currency)} / {type.unit_label}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Form */}
            <div className="lg:col-span-7 space-y-6">
              <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-border/60">
                  <button
                    type="button"
                    onClick={() => setSelectedTypeId(null)}
                    className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" /> Change Type
                  </button>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-brand-surface text-primary flex items-center justify-center">
                      <PlatformIcon platform={selectedType.platform} className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-extrabold text-foreground">{selectedType.display_name}</span>
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="campaign-name" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                    Campaign Name
                  </label>
                  <input
                    id="campaign-name"
                    type="text"
                    minLength={3}
                    maxLength={255}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Spring IG Follow Push"
                    className="w-full h-11 px-4 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="campaign-description" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                    Description <span className="text-muted-foreground normal-case font-medium">(optional)</span>
                  </label>
                  <textarea
                    id="campaign-description"
                    rows={3}
                    maxLength={2000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Notes about this campaign…"
                    className="w-full p-3 text-xs bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="campaign-target-units" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                      Target {selectedType.unit_label}s
                    </label>
                    <input
                      id="campaign-target-units"
                      type="number"
                      min={1}
                      value={targetUnits}
                      onChange={(e) => setTargetUnits(Math.max(1, Number(e.target.value)))}
                      className="w-full h-11 px-4 text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="campaign-unit-price" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                      Unit Price ({formatCurrency(centsToAmount(selectedType.min_unit_price_cents), currency)}–
                      {formatCurrency(centsToAmount(selectedType.max_unit_price_cents), currency)})
                    </label>
                    <input
                      id="campaign-unit-price"
                      type="number"
                      min={centsToAmount(selectedType.min_unit_price_cents)}
                      max={centsToAmount(selectedType.max_unit_price_cents)}
                      step={0.01}
                      value={centsToAmount(unitPrice)}
                      onChange={(e) => setUnitPrice(Math.round(Number(e.target.value) * 100))}
                      className="w-full h-11 px-4 text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-black transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="campaign-starts-at" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                      Start Date <span className="text-muted-foreground normal-case font-medium">(optional)</span>
                    </label>
                    <input
                      id="campaign-starts-at"
                      type="datetime-local"
                      value={startsAt}
                      onChange={(e) => setStartsAt(e.target.value)}
                      className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                    />
                  </div>
                  <div>
                    <label htmlFor="campaign-ends-at" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                      End Date <span className="text-muted-foreground normal-case font-medium">(optional)</span>
                    </label>
                    <input
                      id="campaign-ends-at"
                      type="datetime-local"
                      value={endsAt}
                      onChange={(e) => setEndsAt(e.target.value)}
                      className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                    />
                  </div>
                </div>
              </motion.div>

              {Object.keys(selectedType.required_fields_schema?.properties ?? {}).length > 0 && (
                <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-black text-foreground tracking-tight pb-3 border-b border-border/60">
                    {selectedType.display_name} Details
                  </h3>
                  <DynamicFieldsForm schema={selectedType.required_fields_schema} values={fields} onChange={handleFieldChange} />
                  {selectedType.requires_asset && (
                    <p className="text-[11px] text-muted-foreground bg-muted/40 rounded-xl p-3 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-warning" />
                      This campaign type requires a creative asset before it can be submitted — you can upload one from the
                      campaign page after saving.
                    </p>
                  )}
                </motion.div>
              )}
            </div>

            {/* Right Column: Budget Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
              <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-border/60">
                  <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-warning" />
                    <span>Budget Summary</span>
                  </h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-medium">Campaign Type</span>
                    <span className="font-extrabold text-foreground text-right">{selectedType.display_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-medium">Target</span>
                    <span className="font-extrabold text-foreground">
                      {formatNumber(targetUnits)} {selectedType.unit_label}s
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-medium">Unit Price</span>
                    <span className="font-extrabold text-foreground">{formatCurrency(centsToAmount(unitPrice), currency)}</span>
                  </div>

                  <div className="border-t border-border/60 pt-3 flex justify-between items-center">
                    <span className="font-black text-foreground uppercase tracking-wider text-xs">Budget</span>
                    <span className="font-black text-primary text-2xl tracking-tight">
                      {formatCurrency(centsToAmount(budgetCents), currency)}
                    </span>
                  </div>
                </div>

                <div className="bg-muted/40 p-4 rounded-2xl border border-border/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Available Wallet</span>
                    <span className="font-black text-foreground">{formatCurrency(centsToAmount(availableBalanceCents), currency)}</span>
                  </div>
                  {!hasEnoughFunds ? (
                    <button
                      type="button"
                      onClick={() => setIsFundModalOpen(true)}
                      className="text-xs font-extrabold text-primary hover:underline flex items-center gap-1"
                    >
                      <Wallet className="w-3.5 h-3.5" /> Top Up
                    </button>
                  ) : (
                    <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded-md">Sufficient Funds</span>
                  )}
                </div>

                {!hasEnoughFunds && (
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    You can save this as a draft now — the budget is only reserved when you submit it for review.
                  </p>
                )}

                <button
                  type="button"
                  disabled={!isFormValid || createCampaign.isPending}
                  onClick={handleCreate}
                  className={cn(
                    "w-full h-12 rounded-2xl font-black text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]",
                    "bg-primary text-white shadow-primary/25 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed",
                  )}
                >
                  {createCampaign.isPending ? (
                    <span>Saving…</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save as Draft</span>
                    </>
                  )}
                </button>
              </motion.div>
            </div>
          </div>
        )}
      </motion.div>

      <FundWalletModal isOpen={isFundModalOpen} onClose={() => setIsFundModalOpen(false)} />
    </>
  )
}
