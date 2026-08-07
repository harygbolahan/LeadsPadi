import { useState, useEffect, useRef } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft, Check, Globe, ShieldCheck, Rocket, TrendingUp, Video, Zap,
  FileText, Calendar, ChevronDown, ChevronUp, X, Sparkles, Wallet
} from "lucide-react"
import { useCampaignBuilderStore } from "@/stores/campaignBuilderStore"
import { PLATFORMS, CATEGORIES, QUANTITY_PRESETS } from "@/lib/constants"
import { mockWallet } from "@/lib/mockData"
import { formatCurrency, formatNumber, detectPlatformFromUrl, cn } from "@/lib/utils"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const COUNTRIES_LIST = [
  { name: "United States", code: "US" },
  { name: "United Kingdom", code: "GB" },
  { name: "Canada", code: "CA" },
  { name: "Australia", code: "AU" },
  { name: "Germany", code: "DE" },
  { name: "France", code: "FR" },
  { name: "Nigeria", code: "NG" },
  { name: "Ghana", code: "GH" },
  { name: "Kenya", code: "KE" },
  { name: "South Africa", code: "ZA" },
  { name: "India", code: "IN" },
  { name: "Brazil", code: "BR" },
]

const CAMPAIGN_PRESETS = [
  {
    id: "viral_starter",
    title: "Viral Starter",
    icon: Rocket,
    platform: "twitter",
    category: "Likes / Retweets",
    quantity: 1000,
    unit_price: 15,
    description: "Boost post reach & engagement rapidly",
  },
  {
    id: "audience_surge",
    title: "Audience Surge",
    icon: TrendingUp,
    platform: "instagram",
    category: "Followers",
    quantity: 500,
    unit_price: 25,
    description: "Grow authentic follower base",
  },
  {
    id: "video_boost",
    title: "Video Engagement",
    icon: Video,
    platform: "youtube",
    category: "Views",
    quantity: 5000,
    unit_price: 10,
    description: "High-retention watch time boost",
  },
  {
    id: "express_tiktok",
    title: "Express TikTok",
    icon: Zap,
    platform: "tiktok",
    category: "Likes",
    quantity: 2000,
    unit_price: 20,
    description: "Algorithm trigger package",
  },
]

export function CampaignBuilderPage() {
  const navigate = useNavigate()
  const { draft, updateDraft, resetDraft } = useCampaignBuilderStore()
  const { available_balance } = mockWallet
  const section2Ref = useRef<HTMLDivElement>(null)

  // Collapsible Accordions State
  const [openAccordions, setOpenAccordions] = useState<{
    guidelines: boolean
    countries: boolean
    schedule: boolean
  }>({
    guidelines: true,
    countries: false,
    schedule: false,
  })

  const [showReviewModal, setShowReviewModal] = useState(false)
  const [isFundModalOpen, setIsFundModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [autoDetected, setAutoDetected] = useState<string | null>(null)

  // Calculations
  const platform = draft.platform || "twitter"
  const categories = CATEGORIES[platform] ?? CATEGORIES.all
  const category = draft.category || categories[0]
  const quantity = draft.quantity || 500
  const reward = draft.unit_price || 15.0

  const totalBudget = quantity * reward
  const hasEnoughFunds = available_balance >= totalBudget

  const lastDetectedUrlRef = useRef<string>("")

  const scrollToNextSection = () => {
    setTimeout(() => {
      section2Ref.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 100)
  }

  // Auto URL platform detection effect
  useEffect(() => {
    if (draft.target_url && draft.target_url !== lastDetectedUrlRef.current) {
      const detected = detectPlatformFromUrl(draft.target_url)
      if (detected && PLATFORMS.some((p) => p.id === detected)) {
        lastDetectedUrlRef.current = draft.target_url
        if (detected !== platform) {
          const platformCats = CATEGORIES[detected] ?? CATEGORIES.all
          updateDraft({
            platform: detected,
            category: platformCats[0],
          })
        }
        setAutoDetected(detected)
        scrollToNextSection()
        setTimeout(() => setAutoDetected(null), 3000)
      }
    }
  }, [draft.target_url, platform, updateDraft])


  const toggleAccordion = (key: "guidelines" | "countries" | "schedule") => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleSelectPlatform = (platformId: string) => {
    updateDraft({ platform: platformId, category: CATEGORIES[platformId]?.[0] })
    scrollToNextSection()
  }

  const applyPreset = (preset: (typeof CAMPAIGN_PRESETS)[0]) => {
    updateDraft({
      platform: preset.platform,
      category: preset.category,
      quantity: preset.quantity,
      unit_price: preset.unit_price,
    })
    scrollToNextSection()
  }


  const handleLaunch = async () => {
    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 1200))
    setIsSubmitting(false)
    resetDraft()
    setShowReviewModal(false)
    navigate("/campaigns")
  }

  return (
    <>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="space-y-6 max-w-6xl mx-auto"
      >
        {/* Back Link & Header */}
        <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <NavLink to="/campaigns" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors mb-2">
              <ArrowLeft className="w-4 h-4" /> Back to Campaigns
            </NavLink>
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Create Campaign</span>
              <Rocket className="w-6 h-6 text-primary" />
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Configure parameters and deploy instant growth engagements
            </p>
          </div>

          <button
            type="button"
            onClick={resetDraft}
            className="text-xs font-bold text-muted-foreground hover:text-foreground underline self-start sm:self-auto"
          >
            Reset Form
          </button>
        </motion.div>

        {/* Quick Presets Bar */}
        <motion.div variants={staggerItem} className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-extrabold text-foreground uppercase tracking-wider">1-Click Campaign Templates</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CAMPAIGN_PRESETS.map((preset) => {
              const PresetIcon = preset.icon
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="bg-card rounded-2xl border border-border/80 p-3.5 text-left hover:border-primary/50 hover:shadow-md transition-all group relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <PresetIcon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] font-extrabold text-primary bg-brand-surface px-2 py-0.5 rounded-full border border-brand-light">
                      {formatCurrency(preset.quantity * preset.unit_price)}
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-foreground group-hover:text-primary transition-colors">{preset.title}</h4>
                  <p className="text-[10px] text-muted-foreground truncate mt-0.5">{preset.description}</p>
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7 Cols) - Configurator Cards */}
          <div className="lg:col-span-7 space-y-6">
            {/* Card 1: Platform & Category */}
            <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">1</span>
                  <span>Target Platform & Category</span>
                </h3>
                {autoDetected && (
                  <span className="text-[10px] font-extrabold text-primary bg-brand-surface px-2.5 py-1 rounded-lg border border-brand-light animate-bounce flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-primary inline" /> Auto-detected {autoDetected}
                  </span>
                )}
              </div>

              {/* Platform Selector Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {PLATFORMS.map((p) => {
                  const isSelected = platform === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPlatform(p.id)}
                      className={cn(
                        "flex flex-col items-center gap-2 p-3 rounded-2xl border text-center transition-all group relative overflow-hidden",
                        isSelected
                          ? "border-primary bg-brand-surface text-primary font-bold shadow-xs ring-1 ring-primary/40"
                          : "border-border/80 bg-card text-foreground hover:border-primary/40 hover:bg-muted/40",
                      )}
                    >
                      <div
                        className={cn(
                          "w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105",
                          isSelected ? "bg-white text-primary shadow-xs" : "bg-muted text-muted-foreground",
                        )}
                      >
                        <PlatformIcon platform={p.id} className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold truncate w-full">{p.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Category Chips */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Engagement Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const isSelected = (draft.category || categories[0]) === cat
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => updateDraft({ category: cat })}
                        className={cn(
                          "px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all",
                          isSelected
                            ? "bg-primary text-white border-primary shadow-xs"
                            : "bg-muted/40 border-border/70 text-foreground hover:border-primary/50",
                        )}
                      >
                        {cat}
                      </button>
                    )
                  })}
                </div>
              </div>
            </motion.div>

            {/* Card 2: Target URL & Guidelines (Inline Accordion) */}
            <motion.div ref={section2Ref} variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-4 scroll-mt-6">

              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">2</span>
                  <span>Target Link & Guidelines</span>
                </h3>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Target Post or Profile URL</label>
                <input
                  type="url"
                  value={draft.target_url ?? ""}
                  onChange={(e) => updateDraft({ target_url: e.target.value })}
                  placeholder="https://instagram.com/p/... or https://x.com/..."
                  className="w-full h-12 px-4 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
                />
              </div>

              {/* Execution Guidelines Collapsible Accordion */}
              <div className="border border-border/70 rounded-2xl overflow-hidden bg-muted/30">
                <button
                  type="button"
                  onClick={() => toggleAccordion("guidelines")}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-xs font-extrabold text-foreground">Custom Execution Guidelines</span>
                  </div>
                  {openAccordions.guidelines ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>

                {openAccordions.guidelines && (
                  <div className="p-4 pt-0 border-t border-border/50 space-y-2">
                    <textarea
                      rows={3}
                      value={draft.instructions ?? ""}
                      onChange={(e) => updateDraft({ instructions: e.target.value })}
                      placeholder="Specify task instructions e.g. Like post, retweet, and leave a positive comment..."
                      className="w-full p-3 text-xs bg-background border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium resize-none"
                    />
                    <p className="text-[11px] text-muted-foreground">Clear guidelines ensure high quality fulfillment.</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Card 3: Quantity & Rate */}
            <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">3</span>
                  <span>Volume & Service Rate</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Quantity */}
                <div>
                  <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Target Engagements</label>
                  <input
                    type="number"
                    min={10}
                    max={100000}
                    value={quantity}
                    onChange={(e) => updateDraft({ quantity: Number(e.target.value) })}
                    className="w-full h-11 px-4 text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold transition-all"
                  />
                  <div className="flex gap-1.5 mt-2">
                    {QUANTITY_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => updateDraft({ quantity: preset })}
                        className={cn(
                          "flex-1 h-7 text-[10px] font-black rounded-lg border transition-all",
                          quantity === preset
                            ? "bg-primary text-white border-primary"
                            : "bg-muted/40 border-border/60 text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {preset >= 1000 ? `${preset / 1000}K` : preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reward Rate / Unit price */}
                <div>
                  <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Unit Rate (₦ / engagement)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-xs">₦</span>
                    <input
                      type="number"
                      min={5}
                      step={1}
                      value={reward}
                      onChange={(e) => updateDraft({ unit_price: Number(e.target.value) })}
                      className="w-full h-11 pl-8 pr-4 text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-black transition-all"
                    />
                  </div>
                  <div className="flex gap-1.5 mt-2">
                    {[10, 15, 25, 50].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => updateDraft({ unit_price: rate })}
                        className={cn(
                          "flex-1 h-7 text-[10px] font-black rounded-lg border transition-all",
                          reward === rate
                            ? "bg-primary text-white border-primary"
                            : "bg-muted/40 border-border/60 text-muted-foreground hover:text-foreground",
                        )}
                      >
                        ₦{rate}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Card 4: Geo-Targeting & Delivery Schedule Accordions */}
            <motion.div variants={staggerItem} className="space-y-3">
              {/* Country Targeting Accordion */}
              <div className="bg-card rounded-3xl border border-border/80 overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => toggleAccordion("countries")}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-primary" />
                    <div>
                      <h4 className="text-xs font-extrabold text-foreground">Target Regions & Geo-Fencing</h4>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {draft.target_countries?.length ? `${draft.target_countries.length} Countries Selected` : "Worldwide (All Locations)"}
                      </p>
                    </div>
                  </div>
                  {openAccordions.countries ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>

                {openAccordions.countries && (
                  <div className="p-5 pt-0 border-t border-border/60 space-y-3">
                    <button
                      type="button"
                      onClick={() => updateDraft({ target_countries: [] })}
                      className={cn(
                        "w-full p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all",
                        (!draft.target_countries || draft.target_countries.length === 0)
                          ? "border-primary bg-brand-surface text-primary"
                          : "border-border/80 text-foreground",
                      )}
                    >
                      <span className="flex items-center gap-2"><Globe className="w-4 h-4" /> Worldwide (No restriction)</span>
                      {(!draft.target_countries || draft.target_countries.length === 0) && <Check className="w-4 h-4" />}
                    </button>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                      {COUNTRIES_LIST.map((c) => {
                        const isSelected = (draft.target_countries || []).includes(c.code)
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              const current = draft.target_countries || []
                              const updated = isSelected ? current.filter((code) => code !== c.code) : [...current, c.code]
                              updateDraft({ target_countries: updated })
                            }}
                            className={cn(
                              "p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between text-left transition-all",
                              isSelected ? "border-primary bg-brand-surface text-primary" : "border-border/80 text-foreground hover:border-primary/40",
                            )}
                          >
                            <span>{c.name} ({c.code})</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Speed & Schedule Accordion */}
              <div className="bg-card rounded-3xl border border-border/80 overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => toggleAccordion("schedule")}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <h4 className="text-xs font-extrabold text-foreground">Delivery Schedule & Drip Feed</h4>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {draft.start_date ? `Starts ${draft.start_date}` : "Instant Launch"} · {draft.drip_rate ? `${draft.drip_rate}/hr Drip` : "Max Speed"}
                      </p>
                    </div>
                  </div>
                  {openAccordions.schedule ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>

                {openAccordions.schedule && (
                  <div className="p-5 pt-0 border-t border-border/60 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Start Date</label>
                        <input
                          type="date"
                          value={draft.start_date ?? ""}
                          onChange={(e) => updateDraft({ start_date: e.target.value })}
                          className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">
                          Drip Speed ({draft.drip_rate ? `${draft.drip_rate}/hr` : "Instant Launch"})
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={500}
                          step={10}
                          value={draft.drip_rate ?? 0}
                          onChange={(e) => updateDraft({ drip_rate: Number(e.target.value) })}
                          className="w-full accent-primary mt-2"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right Column (5 Cols) - Sticky Budget Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
            <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-warning" />
                  <span>Budget Summary</span>
                </h3>
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Real-time</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-medium">Platform & Action</span>
                  <span className="font-extrabold text-foreground capitalize">{platform} · {category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-medium">Quantity</span>
                  <span className="font-extrabold text-foreground">{formatNumber(quantity)} engagements</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-medium">Unit Rate</span>
                  <span className="font-extrabold text-foreground">{formatCurrency(reward)} / unit</span>
                </div>

                <div className="border-t border-border/60 pt-3 flex justify-between items-center">
                  <span className="font-black text-foreground uppercase tracking-wider text-xs">TOTAL BUDGET</span>
                  <span className="font-black text-primary text-2xl tracking-tight">{formatCurrency(totalBudget)}</span>
                </div>
              </div>

              {/* Wallet Balance Check */}
              <div className="bg-muted/40 p-4 rounded-2xl border border-border/60 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">AVAILABLE WALLET</span>
                  <span className="font-black text-foreground">{formatCurrency(available_balance)}</span>
                </div>
                {!hasEnoughFunds ? (
                  <button
                    type="button"
                    onClick={() => setIsFundModalOpen(true)}
                    className="text-xs font-extrabold text-primary hover:underline flex items-center gap-1"
                  >
                    <Wallet className="w-3.5 h-3.5" /> + Top Up
                  </button>
                ) : (
                  <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded-md">Sufficient Funds</span>
                )}
              </div>

              {/* Launch Campaign Modal Trigger Button */}
              <button
                type="button"
                disabled={!draft.target_url}
                onClick={() => {
                  if (!hasEnoughFunds) {
                    setIsFundModalOpen(true)
                    return
                  }
                  setShowReviewModal(true)
                }}
                className={cn(
                  "w-full h-12 rounded-2xl font-black text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]",
                  hasEnoughFunds
                    ? "bg-primary text-white shadow-primary/25 hover:bg-primary/90"
                    : "bg-warning text-white shadow-warning/20 hover:bg-warning/90",
                  !draft.target_url && "opacity-50 cursor-not-allowed",
                )}
              >
                {hasEnoughFunds ? (
                  <>
                    <Rocket className="w-4 h-4" />
                    <span>Review & Launch Campaign</span>
                  </>
                ) : (
                  <>
                    <Wallet className="w-4 h-4" />
                    <span>Top Up Wallet to Launch</span>
                  </>
                )}
              </button>
            </motion.div>
          </div>
        </div>

        {/* ─── REVIEW & LAUNCH MODAL DIALOG ─── */}
        <AnimatePresence>
          {showReviewModal && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card rounded-3xl border border-border/80 p-6 sm:p-7 max-w-lg w-full space-y-5 shadow-2xl relative"
              >
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <h3 className="text-lg font-black text-foreground">Confirm Campaign Order</h3>
                  <button onClick={() => setShowReviewModal(false)} className="text-muted-foreground hover:text-foreground">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2 bg-muted/30 p-4 rounded-2xl border border-border/60 text-xs">
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground font-medium">Platform & Category</span>
                    <span className="font-extrabold text-foreground capitalize">{platform} · {category}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground font-medium">Target URL</span>
                    <span className="font-extrabold text-primary truncate max-w-[200px]">{draft.target_url}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground font-medium">Engagements Requested</span>
                    <span className="font-extrabold text-foreground">{formatNumber(quantity)} units</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground font-medium">Total Price</span>
                    <span className="font-black text-primary text-sm">{formatCurrency(totalBudget)}</span>
                  </div>
                </div>

                <label className="flex items-start gap-3 cursor-pointer p-1">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 rounded accent-primary w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs text-muted-foreground leading-relaxed">
                    I authorize payment of <strong className="text-foreground">{formatCurrency(totalBudget)}</strong> for campaign execution.
                  </span>
                </label>

                <button
                  type="button"
                  disabled={!agreed || isSubmitting}
                  onClick={handleLaunch}
                  className="w-full h-12 rounded-xl bg-primary text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-primary/25 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isSubmitting ? (
                    <span>Processing & Launching...</span>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4" />
                      <span>Confirm & Launch Now</span>
                    </>
                  )}
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Fund Wallet Modal */}
      <FundWalletModal isOpen={isFundModalOpen} onClose={() => setIsFundModalOpen(false)} />
    </>
  )
}
