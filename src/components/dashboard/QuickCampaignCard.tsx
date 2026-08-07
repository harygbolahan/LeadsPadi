import { useState, useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Search, ChevronDown, Send, Check, X, ShieldCheck, Zap, Sparkles, Clock, Wallet } from "lucide-react"
import { cn, formatCurrency, detectPlatformFromUrl } from "@/lib/utils"
import { PLATFORMS, CATEGORIES, QUANTITY_PRESETS } from "@/lib/constants"
import { mockWallet } from "@/lib/mockData"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { FundWalletModal } from "@/components/common/FundWalletModal"

const schema = z.object({
  platform: z.string().min(1, "Select a platform"),
  category: z.string().min(1, "Select a category"),
  service: z.string().min(1, "Select a service"),
  target_url: z.string().url("Enter a valid URL (e.g. https://...)"),
  quantity: z.number().min(10, "Minimum 10").max(100000, "Maximum 100,000"),
})

type FormData = {
  platform: string
  category: string
  service: string
  target_url: string
  quantity: number
}

const SERVICE_RATES: Record<string, { rate: number; label: string; speed: string }> = {
  standard: { rate: 10.0, label: "Standard Speed", speed: "~30 mins SLA" },
  premium: { rate: 15.0, label: "Premium Targeted", speed: "~15 mins SLA" },
  express: { rate: 25.0, label: "Express Instant", speed: "Instant Start" },
}

export function QuickCampaignCard() {
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [searchFilter, setSearchFilter] = useState("")
  const [autoDetected, setAutoDetected] = useState<string | null>(null)
  const [isFundModalOpen, setIsFundModalOpen] = useState(false)
  const nextSectionRef = useRef<HTMLDivElement>(null)

  const { register, watch, setValue, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { platform: "twitter", category: "", service: "premium", target_url: "", quantity: 500 },
  })

  const selectedPlatform = watch("platform")
  const selectedService = watch("service")
  const targetUrl = watch("target_url")
  const quantity = watch("quantity") || 0

  const activeServiceRate = SERVICE_RATES[selectedService]?.rate || 15.0
  const activeSpeed = SERVICE_RATES[selectedService]?.speed || "~15 mins SLA"
  const total = quantity * activeServiceRate
  const hasFunds = mockWallet.available_balance >= total

  const platformCategories = selectedPlatform ? CATEGORIES[selectedPlatform] ?? CATEGORIES.all : CATEGORIES.all

  const lastDetectedUrlRef = useRef<string>("")

  const scrollToNextSection = () => {
    setTimeout(() => {
      nextSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    }, 100)
  }

  // URL Auto-Detection Effect
  useEffect(() => {
    if (targetUrl && targetUrl !== lastDetectedUrlRef.current) {
      const detected = detectPlatformFromUrl(targetUrl)
      if (detected && PLATFORMS.some((p) => p.id === detected)) {
        lastDetectedUrlRef.current = targetUrl
        if (detected !== selectedPlatform) {
          setValue("platform", detected)
        }
        setAutoDetected(detected)
        scrollToNextSection()
        setTimeout(() => setAutoDetected(null), 3000)
      }
    }
  }, [targetUrl, selectedPlatform, setValue])

  useEffect(() => {
    if (!watch("category")) {
      const cats = CATEGORIES[selectedPlatform] ?? CATEGORIES.all
      if (cats && cats.length > 0) {
        setValue("category", cats[0])
      }
    }
  }, [selectedPlatform, setValue, watch])

  const handlePlatformSelect = (platformId: string) => {
    setValue("platform", platformId)
    scrollToNextSection()
  }


  const filteredPlatforms = PLATFORMS.filter((p) =>
    p.label.toLowerCase().includes(searchFilter.toLowerCase()),
  )

  const onSubmit = async (_data: FormData) => {
    if (!hasFunds) {
      setIsFundModalOpen(true)
      return
    }
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 1200))
    setSubmitting(false)
    setSuccess(true)
    setTimeout(() => {
      setSuccess(false)
      reset({ platform: "twitter", category: "", service: "premium", target_url: "", quantity: 500 })
    }, 3500)
  }

  if (success) {
    return (
      <div className="bg-card rounded-2xl sm:rounded-3xl border border-border shadow-sm p-6 sm:p-8 flex flex-col items-center justify-center gap-3 sm:gap-4 min-h-[350px] text-center">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-success/10 text-success flex items-center justify-center animate-bounce">
          <Check className="w-7 h-7 sm:w-8 sm:h-8" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-extrabold text-foreground">Order Executed Successfully!</h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md leading-relaxed">
            Your campaign order of <span className="font-bold text-foreground">{quantity} engagements</span> has been placed and fulfillment has begun.
          </p>
        </div>
        <div className="bg-brand-surface border border-brand-light px-3.5 py-2 rounded-xl text-xs font-semibold text-primary flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" /> Total Charged: {formatCurrency(total)}
        </div>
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
              Launch instant growth engagements in under 60 seconds
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-surface text-primary text-[11px] font-bold border border-brand-light">
            <Clock className="w-3.5 h-3.5" />
            <span>{activeSpeed}</span>
          </div>
        </div>

        {/* Target URL Input (Top priority with auto-detection) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-foreground block">Target Post or Profile URL</label>
            {autoDetected && (
              <span className="text-[10px] font-bold text-primary flex items-center gap-1 bg-brand-surface px-2 py-0.5 rounded-md border border-brand-light animate-pulse">
                <Sparkles className="w-3 h-3" /> Auto-detected {autoDetected}
              </span>
            )}
          </div>
          <input
            {...register("target_url")}
            type="url"
            placeholder="Paste post URL e.g. https://instagram.com/p/... or https://x.com/..."
            className={cn(
              "w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium",
              "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all",
              errors.target_url && "border-destructive focus:ring-destructive/30",
            )}
          />
          {errors.target_url && (
            <p className="text-[11px] text-destructive font-medium">{errors.target_url.message}</p>
          )}
        </div>

        {/* Platform Selection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-foreground">Select Platform</label>
            <span className="text-[10px] font-semibold text-muted-foreground">{filteredPlatforms.length} platforms</span>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search platform..."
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-0.5">
            {filteredPlatforms.map((p) => {
              const isSelected = selectedPlatform === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePlatformSelect(p.id)}
                  className={cn(
                    "flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all text-left relative overflow-hidden group min-h-[38px]",
                    isSelected
                      ? "border-primary bg-brand-surface text-primary shadow-xs ring-1 ring-primary/30 font-bold"
                      : "border-border/70 bg-card text-foreground hover:border-primary/40 hover:bg-muted/40",
                  )}
                >
                  <div
                    className={cn(
                      "w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105",
                      isSelected ? "text-primary bg-white shadow-xs" : "text-muted-foreground bg-muted/60",
                    )}
                  >
                    <PlatformIcon platform={p.id} className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate flex-1 text-[11px]">{p.label}</span>
                  {isSelected && <Check className="w-3 h-3 text-primary flex-shrink-0" />}
                </button>
              )
            })}
          </div>
        </div>

        {/* Scroll Anchor Target */}
        <div ref={nextSectionRef} className="scroll-mt-4" />

        {/* Form Fields */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 border-t border-border/60 pt-4">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Category */}
            <div>
              <label className="text-xs font-bold text-foreground mb-1 block">Category</label>
              <div className="relative">
                <select
                  {...register("category")}
                  className={cn(
                    "w-full h-10 pl-3 pr-8 text-xs bg-muted/50 border border-border/80 rounded-xl appearance-none cursor-pointer font-medium",
                    "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all",
                    errors.category && "border-destructive focus:ring-destructive/30",
                  )}
                >
                  <option value="">Select Category...</option>
                  {platformCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
              {errors.category && <p className="text-[11px] text-destructive font-medium mt-1">{errors.category.message}</p>}
            </div>

            {/* Service Speed Tier */}
            <div>
              <label className="text-xs font-bold text-foreground mb-1 block">Service Speed Tier</label>
              <div className="relative">
                <select
                  {...register("service")}
                  className={cn(
                    "w-full h-10 pl-3 pr-8 text-xs bg-muted/50 border border-border/80 rounded-xl appearance-none cursor-pointer font-medium",
                    "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all",
                    errors.service && "border-destructive focus:ring-destructive/30",
                  )}
                >
                  <option value="standard">Standard (₦10.00 / action)</option>
                  <option value="premium">Premium Targeted (₦15.00 / action)</option>
                  <option value="express">Express Instant (₦25.00 / action)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
              {errors.service && <p className="text-[11px] text-destructive font-medium mt-1">{errors.service.message}</p>}
            </div>
          </div>

          {/* Quantity & Presets */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-foreground">Target Quantity</label>
              <span className="text-[10px] text-muted-foreground font-semibold">Min 10 — Max 100K</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                {...register("quantity", { valueAsNumber: true })}
                type="number"
                min={10}
                max={100000}
                className={cn(
                  "sm:col-span-4 h-10 px-3 text-xs bg-muted/50 border border-border/80 rounded-xl font-bold",
                  "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all",
                  errors.quantity && "border-destructive focus:ring-destructive/30",
                )}
              />
              <div className="sm:col-span-8 flex gap-1.5">
                {QUANTITY_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setValue("quantity", preset, { shouldValidate: true })}
                    className={cn(
                      "flex-1 h-10 text-[11px] font-bold rounded-xl border transition-all",
                      quantity === preset
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-muted/40 border-border/70 text-muted-foreground hover:border-primary/50 hover:text-primary",
                    )}
                  >
                    {preset >= 1000 ? `${preset / 1000}K` : preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Price Breakdown Widget */}
          <div className="bg-muted/40 border border-border/70 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Rate: {quantity} units @ ₦{activeServiceRate.toFixed(2)} / unit</span>
              <span className="font-bold text-foreground">{formatCurrency(total)}</span>
            </div>
            <div className="pt-2 border-t border-border/60 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase font-black tracking-wider text-muted-foreground block">TOTAL BUDGET</span>
                <span className="text-lg sm:text-xl font-black text-primary tracking-tight">{formatCurrency(total)}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-semibold text-muted-foreground block">Available Balance</span>
                <span className={cn("text-xs font-bold flex items-center justify-end gap-1", hasFunds ? "text-success" : "text-destructive")}>
                  <Wallet className="w-3 h-3" />
                  {formatCurrency(mockWallet.available_balance)}
                </span>
              </div>
            </div>
          </div>

          {/* Submit / Action Button */}
          <button
            type="submit"
            disabled={submitting}
            className={cn(
              "w-full h-12 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all shadow-md",
              hasFunds
                ? "bg-primary text-white hover:bg-primary/90 active:scale-[0.99] shadow-primary/20"
                : "bg-warning text-white hover:bg-warning/90 active:scale-[0.99]",
              submitting && "opacity-75 cursor-not-allowed",
            )}
          >
            {submitting ? (
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Placing Order...</span>
              </div>
            ) : hasFunds ? (
              <>
                <span>Execute Order Now</span>
                <Send className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Insufficient Funds — Click to Top Up</span>
                <Wallet className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Fund Wallet Modal Modal trigger if low balance */}
      <FundWalletModal isOpen={isFundModalOpen} onClose={() => setIsFundModalOpen(false)} />
    </>
  )
}

