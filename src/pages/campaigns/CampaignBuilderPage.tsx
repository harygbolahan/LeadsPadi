import { useMemo, useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, Rocket, AlertTriangle, Check, ChevronDown, Search, Info, SlidersHorizontal, Wallet } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useCampaignTypes, useCreateCampaign, useSubmitCampaign } from "@/hooks/api/useCampaigns"
import { useWallet } from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, cn } from "@/lib/utils"
import { SUBMIT_ERROR_MESSAGES } from "@/lib/campaignMessages"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { DynamicFieldsForm } from "@/components/campaigns/DynamicFieldsForm"
import { ServicePickerModal } from "@/components/campaigns/ServicePickerModal"
import { PlatformFilterRow } from "@/components/campaigns/PlatformFilterRow"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { Skeleton } from "@/components/ui/skeleton"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import type { CampaignType } from "@/types/campaign"

export function CampaignBuilderPage() {
  const navigate = useNavigate()
  const currency = useAuthStore((state) => state.user?.currency_code)
  const { data: campaignTypes, isLoading: isLoadingTypes } = useCampaignTypes()
  const { data: wallet } = useWallet()
  const createCampaign = useCreateCampaign()
  const submitCampaign = useSubmitCampaign()

  const [activePlatform, setActivePlatform] = useState("all")
  const [search, setSearch] = useState("")
  const [pickerOpen, setPickerOpen] = useState(false)
  const [fundModalOpen, setFundModalOpen] = useState(false)

  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [notes, setNotes] = useState("")
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [targetUnits, setTargetUnits] = useState<number>(1000)
  const [unitPrice, setUnitPrice] = useState<number>(0)
  const [fields, setFields] = useState<Record<string, unknown>>({})
  const [startsAt, setStartsAt] = useState("")
  const [endsAt, setEndsAt] = useState("")
  const [error, setError] = useState<string | null>(null)
  // Set only when create() succeeded but the immediate submit() afterward
  // failed (e.g. needs an asset upload first) — the campaign exists as a
  // draft, so we point the user at it instead of pretending nothing happened.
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

  const handleSelectType = (type: CampaignType) => {
    setSelectedTypeId(type.id)
    setUnitPrice(type.default_unit_price_cents)
    setFields({})
    setName(type.display_name)
    setError(null)
    setSavedDraftId(null)
  }

  const handleFieldChange = (key: string, value: unknown) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const nameValid = name.trim().length >= 3
  const targetUnitsValid = targetUnits >= 1

  const isFormValid = !!selectedType && nameValid && targetUnitsValid

  const handleCreate = async () => {
    if (!selectedType || !isFormValid) return
    setError(null)
    setSavedDraftId(null)
    try {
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

      try {
        await submitCampaign.mutateAsync(campaign.id)
        navigate(`/campaigns/${campaign.id}`)
      } catch (submitErr) {
        // The campaign itself was created fine — it's just not submittable
        // yet (needs an asset, budget out of platform bounds, etc). Leave it
        // as a draft and tell the user exactly what's left, rather than
        // silently stranding it or pretending creation failed.
        setSavedDraftId(campaign.id)
        setError(
          submitErr instanceof ApiError
            ? (SUBMIT_ERROR_MESSAGES[submitErr.errorCode ?? ""] ?? submitErr.message)
            : "Campaign was saved, but couldn't be submitted for review yet.",
        )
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

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6 max-w-2xl mx-auto">
      <motion.div variants={staggerItem}>
        <NavLink to="/campaigns" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors mb-2">
          <ArrowLeft className="w-4 h-4" /> Back to Campaigns
        </NavLink>
        <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
          <span>Create Campaign</span>
          <Rocket className="w-6 h-6 text-primary" />
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Pick a platform and service, then set your quantity and budget.</p>
      </motion.div>

      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
        {isLoadingTypes ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        ) : (
          <>
            <div>
              <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Platform</label>
              <PlatformFilterRow platforms={platformKeys} active={activePlatform} onChange={setActivePlatform} />
            </div>

            <div>
              <label htmlFor="service-search" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  id="service-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search services…"
                  className="w-full h-11 pl-9 pr-3 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Service</label>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full h-14 px-4 flex items-center gap-3 text-left bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 hover:border-primary/50 transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-brand-surface text-primary flex items-center justify-center shrink-0">
                  <PlatformIcon platform={selectedType?.platform ?? "all"} className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  {selectedType ? (
                    <>
                      <p className="text-xs sm:text-sm font-black text-foreground truncate">{selectedType.display_name}</p>
                      <p className="text-[10px] font-bold text-primary mt-0.5">
                        {formatCurrency(
                          centsToAmount(selectedType.price_per_1000_cents ?? selectedType.default_unit_price_cents * 1000),
                          currency,
                        )}{" "}
                        / 1000 {selectedType.unit_label}s
                      </p>
                    </>
                  ) : (
                    <span className="text-xs sm:text-sm font-bold text-muted-foreground">Choose a service…</span>
                  )}
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
              </button>
            </div>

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

      {selectedType && (
        <>
          {selectedType.description && (
            <motion.div
              variants={staggerItem}
              className="flex items-start gap-2 rounded-2xl border border-border/70 bg-muted/40 px-4 py-3 text-[11px] text-muted-foreground leading-relaxed whitespace-pre-line"
            >
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-primary" />
              <span>{selectedType.description}</span>
            </motion.div>
          )}

          <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span>{error}</span>
                  {savedDraftId && (
                    <div>
                      <NavLink to={`/campaigns/${savedDraftId}`} className="underline font-bold">
                        Finish it from the campaign page
                      </NavLink>
                    </div>
                  )}
                </div>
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
              {!nameValid && name.length > 0 && (
                <p className="text-[11px] text-destructive font-semibold mt-1.5">Name must be at least 3 characters.</p>
              )}
            </div>

            {Object.keys(selectedType.required_fields_schema?.properties ?? {}).length > 0 && (
              <div className="space-y-4 pt-1">
                <DynamicFieldsForm schema={selectedType.required_fields_schema} values={fields} onChange={handleFieldChange} />
                {selectedType.requires_asset && (
                  <p className="text-[11px] text-muted-foreground bg-muted/40 rounded-xl p-3 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-warning" />
                    This campaign type requires a creative asset before it can be submitted — you can upload one from the
                    campaign page after saving.
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="campaign-target-units" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                  Quantity ({selectedType.unit_label}s)
                </label>
                <input
                  id="campaign-target-units"
                  type="number"
                  min={1}
                  value={targetUnits}
                  onChange={(e) => setTargetUnits(Math.max(1, Number(e.target.value)))}
                  className="w-full h-11 px-4 text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold transition-all"
                />
                {!targetUnitsValid && (
                  <p className="text-[11px] text-destructive font-semibold mt-1.5">Quantity must be at least 1.</p>
                )}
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

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-primary transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {showAdvanced ? "Hide" : "Show"} notes &amp; scheduling
            </button>

            {showAdvanced && (
              <div className="space-y-4 pt-1">
                <div>
                  <label htmlFor="campaign-notes" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
                    Notes <span className="text-muted-foreground normal-case font-medium">(optional)</span>
                  </label>
                  <textarea
                    id="campaign-notes"
                    rows={3}
                    maxLength={2000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes about this campaign…"
                    className="w-full p-3 text-xs bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium resize-none"
                  />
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
              </div>
            )}

            {hasInsufficientFunds && (
              <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs font-semibold text-warning">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span>Your wallet balance isn't enough to cover this budget. Fund your wallet to continue.</span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-normal text-[11px] text-warning/90">
                    <span>
                      Budget:{" "}
                      <span className="font-bold">{formatCurrency(centsToAmount(budgetCents), currency)}</span>
                    </span>
                    <span>
                      Wallet balance:{" "}
                      <span className="font-bold">
                        {formatCurrency(centsToAmount(wallet?.available_balance_cents ?? 0), currency)}
                      </span>
                    </span>
                    <span>
                      You need:{" "}
                      <span className="font-bold">
                        {formatCurrency(centsToAmount(budgetCents - (wallet?.available_balance_cents ?? 0)), currency)}
                      </span>{" "}
                      more
                    </span>
                  </div>
                </div>
              </div>
            )}

            {hasInsufficientFunds ? (
              <div className="border-t border-border/60 pt-4">
                <button
                  type="button"
                  onClick={() => setFundModalOpen(true)}
                  className="w-full h-12 rounded-2xl font-black text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99] bg-primary text-white shadow-primary/25 hover:bg-primary/90"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Fund Wallet</span>
                </button>
              </div>
            ) : (
              <div className="border-t border-border/60 pt-4">
                <button
                  type="button"
                  disabled={!isFormValid || createCampaign.isPending || submitCampaign.isPending}
                  onClick={handleCreate}
                  className={cn(
                    "w-full h-12 rounded-2xl font-black text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]",
                    "bg-primary text-white shadow-primary/25 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed",
                  )}
                >
                  {createCampaign.isPending || submitCampaign.isPending ? (
                    <span>Creating…</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Create Campaign</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}

      <FundWalletModal isOpen={fundModalOpen} onClose={() => setFundModalOpen(false)} />

      {!isLoadingTypes && allTypes.length === 0 && (
        <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-10 text-center text-sm text-muted-foreground">
          No campaign types are available right now. Please check back later.
        </motion.div>
      )}
    </motion.div>
  )
}
