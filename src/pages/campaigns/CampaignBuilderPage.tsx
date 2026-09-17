import { useMemo, useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, Rocket, AlertTriangle, Check, Search, Info, SlidersHorizontal, Wallet } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useCampaignTypes, useCreateCampaign } from "@/hooks/api/useCampaigns"
import { useWallet } from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, formatNumber, cn } from "@/lib/utils"
import { QUANTITY_PRESETS, MIN_QUANTITY, MAX_QUANTITY } from "@/lib/constants"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { FulfillmentFieldsForm } from "@/components/campaigns/FulfillmentFieldsForm"
import { ServicePickerModal } from "@/components/campaigns/ServicePickerModal"
import { PlatformFilterRow } from "@/components/campaigns/PlatformFilterRow"
import { Skeleton } from "@/components/ui/skeleton"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import type { CampaignFields, CampaignType } from "@/types/campaign"

export function CampaignBuilderPage() {
  const navigate = useNavigate()
  const currency = useAuthStore((state) => state.user?.currency_code)
  const { data: campaignTypes, isLoading: isLoadingTypes } = useCampaignTypes()
  const { data: wallet } = useWallet()
  const createCampaign = useCreateCampaign()

  const [activePlatform, setActivePlatform] = useState("all")
  const [search, setSearch] = useState("")
  const [pickerOpen, setPickerOpen] = useState(false)

  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [notes, setNotes] = useState("")
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [targetUnits, setTargetUnits] = useState<number>(1000)
  const [unitPrice, setUnitPrice] = useState<number>(0)
  const [fields, setFields] = useState<CampaignFields>({})
  const [startsAt, setStartsAt] = useState("")
  const [endsAt, setEndsAt] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [savedDraftId, setSavedDraftId] = useState<string | null>(null)

  const platformKeys = useMemo(() => Object.keys(campaignTypes ?? {}), [campaignTypes])
  const allTypes = useMemo(() => Object.values(campaignTypes ?? {}).flat(), [campaignTypes])

  const filteredTypes = useMemo(() => {
    let list = activePlatform === "all" ? allTypes : campaignTypes?.[activePlatform] ?? []
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (type) => type.display_name.toLowerCase().includes(q) || type.slug.toLowerCase().includes(q),
      )
    }
    return list
  }, [activePlatform, allTypes, campaignTypes, search])

  const selectedType: CampaignType | undefined = useMemo(
    () => allTypes.find((t) => t.id === selectedTypeId),
    [allTypes, selectedTypeId],
  )

  const budgetCents = targetUnits * unitPrice
  const hasInsufficientFunds = !!wallet && budgetCents > wallet.available_balance_cents

  const currentStep = !selectedType ? 1 : !name.trim() ? 2 : 3

  const handleSelectType = (type: CampaignType) => {
    setSelectedTypeId(type.id)
    setUnitPrice(type.default_unit_price_cents)
    setFields({})
    setName(type.display_name)
    setError(null)
    setSavedDraftId(null)
  }

  const handleFieldChange = (key: keyof CampaignFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const nameValid = name.trim().length >= 3
  const targetUnitsValid = targetUnits >= MIN_QUANTITY && targetUnits <= MAX_QUANTITY
  const linkValid = (() => {
    if (!fields.link) return false
    try {
      new URL(fields.link)
      return true
    } catch {
      return false
    }
  })()

  const isFormValid = !!selectedType && nameValid && targetUnitsValid && linkValid

  const handleCreate = async () => {
    if (!selectedType || !isFormValid) return
    setError(null)
    setSavedDraftId(null)
    try {
      // One call: validates, debits the wallet, and pushes to the fulfillment
      // partner. The returned `status` is the outcome.
      const campaign = await createCampaign.mutateAsync({
        campaign_type_id: selectedType.id,
        name: name.trim(),
        description: notes.trim() || null,
        target_units: targetUnits,
        unit_price_cents: unitPrice,
        fields,
        ...(startsAt ? { starts_at: new Date(startsAt).toISOString() } : {}),
        ...(endsAt ? { ends_at: new Date(endsAt).toISOString() } : {}),
      })

      if (campaign.status === "draft") {
        // Payment couldn't be taken (low balance / frozen wallet). The campaign
        // is saved — point the user at it so nothing is re-entered; they add
        // funds and launch it from the campaign page.
        setSavedDraftId(campaign.id)
        setError(
          campaign.launch_error ??
            "Your campaign was saved but couldn't be launched — add funds and launch it from the campaign page.",
        )
        return
      }

      // active / syncing / approved / sync_failed — the detail page shows the
      // right state (live, scheduled, or finishing launch).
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
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <motion.div variants={staggerItem}>
        <NavLink to="/campaigns" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Campaigns
        </NavLink>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2.5">
              <span>Create New Campaign</span>
              <Rocket className="w-6 h-6 text-primary" />
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-medium">Pick a service, set your budget, and launch — your campaign goes live automatically, no review wait.</p>
          </div>
        </div>
      </motion.div>

      {/* Step Indicator */}
      <motion.div variants={staggerItem} className="grid grid-cols-3 gap-2 bg-card rounded-2xl border border-border p-2 shadow-sm">
        <div className={cn("flex items-center gap-2 p-2.5 rounded-xl transition-all", currentStep >= 1 ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground")}>
          <div className="w-6 h-6 rounded-lg bg-primary text-primary-foreground text-xs font-black flex items-center justify-center shrink-0">1</div>
          <span className="text-xs truncate">1. Service</span>
        </div>
        <div className={cn("flex items-center gap-2 p-2.5 rounded-xl transition-all", currentStep >= 2 ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground")}>
          <div className="w-6 h-6 rounded-lg bg-primary text-primary-foreground text-xs font-black flex items-center justify-center shrink-0">2</div>
          <span className="text-xs truncate">2. Configuration</span>
        </div>
        <div className={cn("flex items-center gap-2 p-2.5 rounded-xl transition-all", currentStep >= 3 ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground")}>
          <div className="w-6 h-6 rounded-lg bg-primary text-primary-foreground text-xs font-black flex items-center justify-center shrink-0">3</div>
          <span className="text-xs truncate">3. Budget & Launch</span>
        </div>
      </motion.div>

      {/* Step 1: Service Picker */}
      <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
            <span>Step 1: Choose Platform &amp; Service</span>
          </h2>
          {selectedType && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Change Service
            </button>
          )}
        </div>

        {isLoadingTypes ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : (
          <>
            <div>
              <PlatformFilterRow platforms={platformKeys} active={activePlatform} onChange={setActivePlatform} />
            </div>

            {!selectedType ? (
              <div className="space-y-3 pt-1">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search services (e.g. Followers, Views, Likes)..."
                    className="w-full h-10 pl-10 pr-3 text-xs bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                  {filteredTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleSelectType(type)}
                      className="p-3.5 rounded-xl border border-border bg-background hover:border-primary/50 text-left transition-all hover:shadow-sm space-y-1 group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <PlatformIcon platform={type.platform?.slug ?? ""} className="w-4 h-4 text-primary" />
                          <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                            {type.display_name}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md shrink-0">
                          {formatCurrency(centsToAmount(type.default_unit_price_cents * 1000), currency)} / 1K
                        </span>
                      </div>
                      {type.description && (
                        <p className="text-[11px] text-muted-foreground line-clamp-1">{type.description}</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 font-bold shadow-sm">
                    <PlatformIcon platform={selectedType.platform?.slug ?? ""} className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-foreground">{selectedType.display_name}</h3>
                    <p className="text-[11px] font-semibold text-primary mt-0.5">
                      Rate: {formatCurrency(centsToAmount(selectedType.default_unit_price_cents * 1000), currency)} per 1,000 {selectedType.unit_label}s
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-bold text-foreground hover:bg-muted transition-colors"
                >
                  Change
                </button>
              </div>
            )}

            <ServicePickerModal
              open={pickerOpen}
              onOpenChange={setPickerOpen}
              types={filteredTypes}
              selectedTypeId={selectedTypeId}
              currency={currency}
              onSelect={handleSelectType}
            />
          </>
        )}
      </motion.div>

      {/* Step 2: Campaign Configuration */}
      {selectedType && (
        <>
          {selectedType.description && (
            <motion.div
              variants={staggerItem}
              className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground leading-relaxed"
            >
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
              <span>{selectedType.description}</span>
            </motion.div>
          )}

          <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-5">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Step 2: Campaign Parameters &amp; Targets
            </h2>

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="font-bold">{savedDraftId ? "Saved as draft — not launched" : "Couldn't launch your campaign"}</p>
                  <p className="font-medium">{error}</p>
                  {savedDraftId && (
                    <NavLink to={`/campaigns/${savedDraftId}`} className="inline-block font-bold underline">
                      Open the draft to finish launching
                    </NavLink>
                  )}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="campaign-name" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                Campaign Title <span className="text-destructive">*</span>
              </label>
              <input
                id="campaign-name"
                type="text"
                minLength={3}
                maxLength={255}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Summer Instagram Follower Growth"
                className="w-full h-10 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-colors"
              />
            </div>

            <div className="space-y-4 pt-1 border-t border-border/60">
              <FulfillmentFieldsForm values={fields} onChange={handleFieldChange} />
            </div>
          </motion.div>

          {/* Step 3: Quantity, Budget & Launch */}
          <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-5">
            <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Step 3: Target Quantity &amp; Budget Summary
            </h2>

            {/* Quantity Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="campaign-target-units" className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Target Quantity ({selectedType.unit_label}s)
                </label>
                <span className="text-xs font-bold text-primary">{formatNumber(targetUnits)} {selectedType.unit_label}s</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {QUANTITY_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTargetUnits(preset)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                      targetUnits === preset
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-muted",
                    )}
                  >
                    {formatNumber(preset)}
                  </button>
                ))}
              </div>

              <input
                id="campaign-target-units"
                type="number"
                min={MIN_QUANTITY}
                max={MAX_QUANTITY}
                value={targetUnits}
                onChange={(e) => setTargetUnits(Number(e.target.value))}
                onBlur={() => setTargetUnits((v) => Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, v || 0)))}
                className="w-full h-10 px-3.5 text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold transition-colors mt-2"
              />
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[11px] font-bold text-muted-foreground">Min: {MIN_QUANTITY}</span>
                <span className="text-[11px] font-bold text-muted-foreground">Max: {formatNumber(MAX_QUANTITY)}</span>
              </div>
              {!targetUnitsValid && (
                <p className="text-[11px] font-bold text-destructive">
                  Quantity must be between {MIN_QUANTITY} and {formatNumber(MAX_QUANTITY)}.
                </p>
              )}
            </div>

            {/* Live Budget Calculator Card */}
            <div className="bg-muted/40 rounded-2xl border border-border p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-muted-foreground">Unit Price</span>
                <span className="font-bold text-foreground">
                  {formatCurrency(centsToAmount(unitPrice), currency)} / unit
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-muted-foreground">Target Units</span>
                <span className="font-bold text-foreground">{formatNumber(targetUnits)}</span>
              </div>
              <div className="border-t border-border pt-2 flex items-center justify-between">
                <span className="text-xs font-bold text-foreground uppercase tracking-wider">Total Campaign Budget</span>
                <span className="text-lg font-black text-primary">
                  {formatCurrency(centsToAmount(budgetCents), currency)}
                </span>
              </div>
            </div>

            {/* Optional Notes & Scheduling Toggle */}
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {showAdvanced ? "Hide" : "Show"} Optional Notes &amp; Scheduling
            </button>

            {showAdvanced && (
              <div className="space-y-4 pt-2 border-t border-border">
                <div>
                  <label htmlFor="campaign-notes" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">
                    Notes <span className="text-muted-foreground normal-case font-normal">(optional)</span>
                  </label>
                  <textarea
                    id="campaign-notes"
                    rows={3}
                    maxLength={2000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes for order fulfillment..."
                    className="w-full p-3 text-xs bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="campaign-starts-at" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">
                      Start Date
                    </label>
                    <input
                      id="campaign-starts-at"
                      type="datetime-local"
                      value={startsAt}
                      onChange={(e) => setStartsAt(e.target.value)}
                      className="w-full h-10 px-3 text-xs bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                    />
                  </div>
                  <div>
                    <label htmlFor="campaign-ends-at" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">
                      End Date
                    </label>
                    <input
                      id="campaign-ends-at"
                      type="datetime-local"
                      value={endsAt}
                      onChange={(e) => setEndsAt(e.target.value)}
                      className="w-full h-10 px-3 text-xs bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {hasInsufficientFunds && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span>Insufficient wallet balance to cover this campaign budget.</span>
                  <div className="flex flex-wrap items-center gap-x-3 text-[11px]">
                    <span>Budget: <strong className="text-foreground">{formatCurrency(centsToAmount(budgetCents), currency)}</strong></span>
                    <span>Available: <strong className="text-foreground">{formatCurrency(centsToAmount(wallet?.available_balance_cents ?? 0), currency)}</strong></span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {hasInsufficientFunds ? (
              <button
                type="button"
                onClick={() => navigate("/wallet")}
                className="w-full h-12 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Wallet className="w-4 h-4" />
                <span>Fund Wallet</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!isFormValid || createCampaign.isPending}
                onClick={handleCreate}
                className={cn(
                  "w-full h-12 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2",
                  "bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]",
                )}
              >
                {createCampaign.isPending ? (
                  <span>Launching Campaign...</span>
                ) : (
                  <>
                    <Check className="w-4.5 h-4.5" />
                    <span>Launch Campaign</span>
                  </>
                )}
              </button>
            )}
          </motion.div>
        </>
      )}

      {!isLoadingTypes && allTypes.length === 0 && (
        <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border p-8 text-center text-sm text-muted-foreground font-medium">
          No campaign types are available right now. Please check back later.
        </motion.div>
      )}
    </motion.div>
  )
}
