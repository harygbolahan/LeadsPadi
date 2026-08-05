import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Search, ChevronDown, Send, Check, X, ShieldCheck, Zap, Info } from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { PLATFORMS, CATEGORIES, PLATFORM_FEE_PERCENT, QUANTITY_PRESETS } from "@/lib/constants"
import { mockWallet } from "@/lib/mockData"
import { PlatformIcon } from "@/components/common/PlatformIcon"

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

const SERVICE_RATES: Record<string, { rate: number; label: string; badge: string }> = {
  standard: { rate: 10.0, label: "Standard Speed - Real Workers", badge: "Normal Delivery" },
  premium: { rate: 15.0, label: "Premium Targeted - High Retention", badge: "Recommended" },
  express: { rate: 25.0, label: "Express Instant Launch - Fast Speed", badge: "Fast SLA" },
}

export function QuickCampaignCard() {
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [searchFilter, setSearchFilter] = useState("")
  const [serviceType, setServiceType] = useState<"global" | "custom">("global")

  const { register, watch, setValue, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { platform: "all", category: "", service: "premium", target_url: "", quantity: 500 },
  })

  const selectedPlatform = watch("platform")
  const selectedService = watch("service")
  const quantity = watch("quantity") || 0

  const activeServiceRate = SERVICE_RATES[selectedService]?.rate || 15.0
  const subtotal = quantity * activeServiceRate
  const fee = subtotal * (PLATFORM_FEE_PERCENT / 100)
  const total = subtotal + fee
  const hasFunds = mockWallet.available_balance >= total

  const platformCategories = selectedPlatform ? CATEGORIES[selectedPlatform] ?? CATEGORIES.all : CATEGORIES.all

  useEffect(() => {
    setValue("category", "")
  }, [selectedPlatform, setValue])

  const filteredPlatforms = PLATFORMS.filter((p) =>
    p.label.toLowerCase().includes(searchFilter.toLowerCase()),
  )

  const onSubmit = async (_data: FormData) => {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 1200))
    setSubmitting(false)
    setSuccess(true)
    setTimeout(() => { setSuccess(false); reset({ platform: "all", category: "", service: "premium", target_url: "", quantity: 500 }) }, 3500)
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
            Your campaign order of <span className="font-bold text-foreground">{quantity} engagements</span> has been placed into escrow and worker fulfillment has begun.
          </p>
        </div>
        <div className="bg-brand-surface border border-brand-light px-3.5 py-2 rounded-xl text-xs font-semibold text-primary flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" /> Escrow Locked: {formatCurrency(total)}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 shadow-sm p-4 sm:p-7 space-y-5 sm:space-y-6 relative overflow-hidden">
      {/* Header & Service Type Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4 sm:pb-5">
        <div>
          <h3 className="text-base sm:text-lg font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Quick Campaign Builder</span>
            <Zap className="w-4 h-4 text-primary" />
          </h3>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Deploy high-quality engagements in under 60 seconds</p>
        </div>
        <div className="flex items-center gap-1 bg-muted/70 p-1 rounded-xl w-full sm:w-auto border border-border/40">
          <button
            type="button"
            onClick={() => setServiceType("global")}
            className={cn(
              "flex-1 sm:flex-initial px-3 py-1.5 text-xs font-bold rounded-lg transition-all text-center",
              serviceType === "global"
                ? "bg-primary text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Global Service
          </button>
          <button
            type="button"
            onClick={() => setServiceType("custom")}
            className={cn(
              "flex-1 sm:flex-initial px-3 py-1.5 text-xs font-bold rounded-lg transition-all text-center",
              serviceType === "custom"
                ? "bg-primary text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Custom Campaign
          </button>
        </div>
      </div>

      {/* Platform Picker */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-foreground">1. Select Target Platform</label>
          <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground">
            {filteredPlatforms.length} platforms
          </span>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search platforms (e.g. Instagram, TikTok)..."
            className="w-full h-10 pl-10 pr-9 text-xs bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all"
          />
          {searchFilter && (
            <button
              type="button"
              onClick={() => setSearchFilter("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Platform Icons Grid (Responsive 2 cols on mobile, 4 cols desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-44 sm:max-h-48 overflow-y-auto pr-0.5">
          {filteredPlatforms.map((p) => {
            const isSelected = selectedPlatform === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setValue("platform", p.id)}
                className={cn(
                  "flex items-center gap-2 px-2.5 py-2 sm:py-2.5 rounded-xl border text-xs font-semibold transition-all text-left relative overflow-hidden group min-h-[40px]",
                  isSelected
                    ? "border-primary bg-brand-surface text-primary shadow-sm ring-1 ring-primary/30"
                    : "border-border/70 bg-card text-foreground hover:border-primary/40 hover:bg-muted/40",
                )}
              >
                <div
                  className={cn(
                    "w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105",
                    isSelected ? "text-primary bg-white shadow-xs" : "text-muted-foreground bg-muted/60",
                  )}
                >
                  <PlatformIcon platform={p.id} className="w-3.5 h-3.5" />
                </div>
                <span className="truncate flex-1 text-[11px] sm:text-xs">{p.label}</span>
                {isSelected && <Check className="w-3 h-3 text-primary flex-shrink-0" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 border-t border-border/60 pt-4 sm:pt-5">
        {/* Category & Service Tier Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Category */}
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">2. Category</label>
            <div className="relative">
              <select
                {...register("category")}
                className={cn(
                  "w-full h-11 pl-3.5 pr-8 text-xs bg-muted/50 border border-border/80 rounded-xl appearance-none cursor-pointer font-medium",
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

          {/* Service Tier */}
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">3. Service Speed Tier</label>
            <div className="relative">
              <select
                {...register("service")}
                className={cn(
                  "w-full h-11 pl-3.5 pr-8 text-xs bg-muted/50 border border-border/80 rounded-xl appearance-none cursor-pointer font-medium",
                  "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all",
                  errors.service && "border-destructive focus:ring-destructive/30",
                )}
              >
                <option value="standard">Standard Speed (₦10.00 / action)</option>
                <option value="premium">Premium Targeted (₦15.00 / action)</option>
                <option value="express">Express Instant Launch (₦25.00 / action)</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
            {errors.service && <p className="text-[11px] text-destructive font-medium mt-1">{errors.service.message}</p>}
          </div>
        </div>

        {/* Link & Quantity Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Target Link */}
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block">4. Target URL / Profile Link</label>
            <input
              {...register("target_url")}
              type="url"
              placeholder="https://instagram.com/p/..."
              className={cn(
                "w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium",
                "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all",
                errors.target_url && "border-destructive focus:ring-destructive/30",
              )}
            />
            {errors.target_url && <p className="text-[11px] text-destructive font-medium mt-1">{errors.target_url.message}</p>}
          </div>

          {/* Quantity Input */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-foreground">5. Quantity</label>
              <span className="text-[10px] text-muted-foreground font-semibold">Min 10 — Max 100K</span>
            </div>
            <input
              {...register("quantity", { valueAsNumber: true })}
              type="number"
              min={10}
              max={100000}
              className={cn(
                "w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-semibold",
                "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all",
                errors.quantity && "border-destructive focus:ring-destructive/30",
              )}
            />
          </div>
        </div>

        {/* Quantity Presets */}
        <div className="space-y-1">
          <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground">Popular quantity presets:</span>
          <div className="flex gap-1.5 sm:gap-2">
            {QUANTITY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setValue("quantity", preset, { shouldValidate: true })}
                className={cn(
                  "flex-1 h-8 text-[11px] sm:text-xs font-bold rounded-lg border transition-all",
                  quantity === preset
                    ? "bg-primary text-white border-primary shadow-xs"
                    : "bg-muted/50 border-border/70 text-muted-foreground hover:border-primary/50 hover:text-primary",
                )}
              >
                {preset >= 1000 ? `${preset / 1000}K` : preset}
              </button>
            ))}
          </div>
        </div>

        {/* Price Breakdown Widget */}
        <div className="bg-muted/40 border border-border/70 rounded-2xl p-3.5 sm:p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="truncate">Base ({quantity} @ ₦{activeServiceRate.toFixed(2)})</span>
            <span className="font-semibold text-foreground flex-shrink-0">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1 truncate">
              Escrow Fee ({PLATFORM_FEE_PERCENT}%)
              <Info className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            </span>
            <span className="font-semibold text-foreground flex-shrink-0">{formatCurrency(fee)}</span>
          </div>
          <div className="pt-2 border-t border-border/60 flex items-center justify-between">
            <div>
              <span className="text-[9px] sm:text-[10px] uppercase font-extrabold tracking-wider text-muted-foreground block">TOTAL ESCROW CHARGE</span>
              <span className="text-lg sm:text-xl font-black text-primary">{formatCurrency(total)}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] sm:text-[10px] font-semibold text-muted-foreground block">Wallet Balance</span>
              <span className={cn("text-xs font-bold", hasFunds ? "text-success" : "text-destructive")}>
                {formatCurrency(mockWallet.available_balance)}
              </span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className={cn(
            "w-full h-12 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-md",
            hasFunds
              ? "bg-primary text-white hover:bg-primary/90 active:scale-[0.99] shadow-primary/20"
              : "bg-warning text-white hover:bg-warning/90",
            submitting && "opacity-75 cursor-not-allowed",
          )}
        >
          {submitting ? (
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Placing Order...</span>
            </div>
          ) : (
            <>
              <span>{hasFunds ? "Execute Order Now" : "Add Funds & Execute"}</span>
              <Send className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  )
}
