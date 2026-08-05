import { useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft, Check, Globe, Zap, DollarSign, ShieldCheck, Rocket,
  FileText, Calendar, SlidersHorizontal, ChevronRight, X, Sparkles, HelpCircle
} from "lucide-react"
import { useCampaignBuilderStore } from "@/stores/campaignBuilderStore"
import { PLATFORMS, CATEGORIES, QUANTITY_PRESETS, PLATFORM_FEE_PERCENT } from "@/lib/constants"
import { mockWallet } from "@/lib/mockData"
import { formatCurrency, formatNumber } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { PlatformIcon } from "@/components/common/PlatformIcon"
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

export function CampaignBuilderPage() {
  const navigate = useNavigate()
  const { draft, updateDraft, resetDraft } = useCampaignBuilderStore()
  const { available_balance } = mockWallet

  // Drawers & Modals state
  const [activeDrawer, setActiveDrawer] = useState<"instructions" | "countries" | "schedule" | null>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [agreed, setAgreed] = useState(false)

  // Calculations
  const platform = draft.platform || "twitter"
  const categories = CATEGORIES[platform] ?? CATEGORIES.all
  const category = draft.category || categories[0]
  const quantity = draft.quantity || 500
  const reward = draft.reward_per_worker || 15.00

  const subtotal = quantity * reward
  const platformFee = subtotal * (PLATFORM_FEE_PERCENT / 100)
  const totalEscrow = subtotal + platformFee
  const hasEnoughFunds = available_balance >= totalEscrow

  const handleLaunch = async () => {
    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 1200))
    setIsSubmitting(false)
    resetDraft()
    setShowReviewModal(false)
    navigate("/campaigns")
  }

  return (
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
            Configure your campaign parameters and launch instant worker actions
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

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 Cols) - Configurator Cards */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Platform & Category */}
          <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">1</span>
                <span>Platform & Action Type</span>
              </h3>
              <span className="text-xs font-bold text-primary capitalize">{platform}</span>
            </div>

            {/* Platform Selector Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {PLATFORMS.map((p) => {
                const isSelected = platform === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updateDraft({ platform: p.id, category: CATEGORIES[p.id]?.[0] })}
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

          {/* Card 2: Target URL & Worker Instructions */}
          <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">2</span>
                <span>Target Link & Instructions</span>
              </h3>
            </div>

            <div>
              <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Target Post or Profile URL</label>
              <input
                type="url"
                value={draft.target_url ?? ""}
                onChange={(e) => updateDraft({ target_url: e.target.value })}
                placeholder="https://twitter.com/yourusername/status/..."
                className="w-full h-12 px-4 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
              />
            </div>

            {/* Instructions Drawer Trigger Box */}
            <div className="bg-muted/40 border border-border/60 rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="text-xs font-extrabold text-foreground">Worker Instructions</span>
                </div>
                <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                  {draft.instructions || "Click to add custom guidelines & unfollow rules"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveDrawer("instructions")}
                className="h-9 px-3.5 rounded-xl bg-card border border-border/80 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-all whitespace-nowrap flex-shrink-0"
              >
                Configure Drawer
              </button>
            </div>
          </motion.div>

          {/* Card 3: Quantity & Payout Rate */}
          <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold">3</span>
                <span>Volume & Reward Payout</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Quantity */}
              <div>
                <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Required Workers</label>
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

              {/* Reward */}
              <div>
                <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Reward / Worker (₦)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-xs">₦</span>
                  <input
                    type="number"
                    min={5}
                    step={1}
                    value={reward}
                    onChange={(e) => updateDraft({ reward_per_worker: Number(e.target.value) })}
                    className="w-full h-11 pl-8 pr-4 text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-black transition-all"
                  />
                </div>
                <div className="flex gap-1.5 mt-2">
                  {[10, 15, 25, 50].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => updateDraft({ reward_per_worker: rate })}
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

          {/* Card 4: Drawers Action Row (Country Targeting & Delivery Schedule) */}
          <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Country Targeting Drawer Button */}
            <button
              type="button"
              onClick={() => setActiveDrawer("countries")}
              className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm hover:border-primary/50 text-left transition-all group flex items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary" />
                  <span className="text-xs font-extrabold text-foreground">Target Regions</span>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">
                  {draft.target_countries?.length ? `${draft.target_countries.length} Countries Selected` : "Worldwide (No restriction)"}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
            </button>

            {/* Schedule & Delivery Speed Drawer Button */}
            <button
              type="button"
              onClick={() => setActiveDrawer("schedule")}
              className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm hover:border-primary/50 text-left transition-all group flex items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="text-xs font-extrabold text-foreground">Schedule & Speed</span>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">
                  {draft.start_date ? `Starts ${draft.start_date}` : "Instant Launch"} · {draft.drip_rate ? `${draft.drip_rate}/hr Drip` : "Max Speed"}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
            </button>
          </motion.div>
        </div>

        {/* Right Column (5 Cols) - Sticky Escrow Budget Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-warning" />
                <span>Escrow Summary</span>
              </h3>
              <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Real-time</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground font-medium">Quantity</span>
                <span className="font-extrabold text-foreground">{formatNumber(quantity)} workers</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground font-medium">Reward Rate</span>
                <span className="font-extrabold text-foreground">{formatCurrency(reward)} / action</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground font-medium">Worker Pool Subtotal</span>
                <span className="font-extrabold text-foreground">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground font-medium">Platform Fee ({PLATFORM_FEE_PERCENT}%)</span>
                <span className="font-extrabold text-foreground">{formatCurrency(platformFee)}</span>
              </div>

              <div className="border-t border-border/60 pt-3 flex justify-between items-center">
                <span className="font-black text-foreground uppercase tracking-wider text-xs">TOTAL ESCROW DEPOSIT</span>
                <span className="font-black text-primary text-2xl tracking-tight">{formatCurrency(totalEscrow)}</span>
              </div>
            </div>

            {/* Wallet Balance Check */}
            <div className="bg-muted/40 p-4 rounded-2xl border border-border/60 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">AVAILABLE WALLET</span>
                <span className="font-black text-foreground">{formatCurrency(available_balance)}</span>
              </div>
              {!hasEnoughFunds && (
                <NavLink to="/wallet" className="text-xs font-bold text-primary hover:underline">
                  + Fund Wallet
                </NavLink>
              )}
            </div>

            {/* Launch Campaign Modal Trigger Button */}
            <button
              type="button"
              disabled={!draft.target_url}
              onClick={() => setShowReviewModal(true)}
              className="w-full h-12 rounded-2xl bg-primary text-white font-black text-xs sm:text-sm shadow-lg shadow-primary/25 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <Rocket className="w-4 h-4" />
              <span>Review & Launch Campaign</span>
            </button>
          </motion.div>
        </div>
      </div>

      {/* ─── DRAWERS OVERLAYS (Framer Motion Slide-Over Drawers) ─── */}
      <AnimatePresence>
        {activeDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDrawer(null)}
              className="absolute inset-0"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="relative w-full max-w-md bg-card h-full border-l border-border/80 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border/60">
                <h3 className="text-lg font-black text-foreground capitalize">
                  {activeDrawer === "instructions" && "Worker Instructions"}
                  {activeDrawer === "countries" && "Country Targeting"}
                  {activeDrawer === "schedule" && "Schedule & Speed"}
                </h3>
                <button onClick={() => setActiveDrawer(null)} className="p-1 rounded-lg text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="py-6 flex-1 space-y-4">
                {activeDrawer === "instructions" && (
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-foreground block uppercase tracking-wider">Detailed Task Instructions</label>
                    <textarea
                      rows={8}
                      value={draft.instructions ?? ""}
                      onChange={(e) => updateDraft({ instructions: e.target.value })}
                      placeholder="e.g. Follow the account, like the pinned post, and leave a positive comment. Do not unfollow for 30 days."
                      className="w-full p-4 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium resize-none"
                    />
                    <p className="text-[11px] text-muted-foreground">Clear instructions ensure faster worker verification.</p>
                  </div>
                )}

                {activeDrawer === "countries" && (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => updateDraft({ target_countries: [] })}
                      className={cn(
                        "w-full p-3 rounded-2xl border text-xs font-bold flex items-center justify-between transition-all",
                        (!draft.target_countries || draft.target_countries.length === 0)
                          ? "border-primary bg-brand-surface text-primary"
                          : "border-border/80 text-foreground",
                      )}
                    >
                      <span className="flex items-center gap-2"><Globe className="w-4 h-4" /> Worldwide (All Countries)</span>
                      {(!draft.target_countries || draft.target_countries.length === 0) && <Check className="w-4 h-4" />}
                    </button>

                    <div className="grid grid-cols-2 gap-2 pt-2">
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
                              "p-3 rounded-xl border text-xs font-semibold flex items-center justify-between text-left transition-all",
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

                {activeDrawer === "schedule" && (
                  <div className="space-y-4">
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
                        Delivery Speed ({draft.drip_rate ? `${draft.drip_rate}/hr drip` : "Instant Speed"})
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={500}
                        step={10}
                        value={draft.drip_rate ?? 0}
                        onChange={(e) => updateDraft({ drip_rate: Number(e.target.value) })}
                        className="w-full accent-primary"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer Close */}
              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md"
              >
                Save & Close Drawer
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
                <h3 className="text-lg font-black text-foreground">Confirm Campaign Escrow</h3>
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
                  <span className="text-muted-foreground font-medium">Quantity Required</span>
                  <span className="font-extrabold text-foreground">{formatNumber(quantity)} workers</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground font-medium">Escrow Deposit</span>
                  <span className="font-black text-primary text-sm">{formatCurrency(totalEscrow)}</span>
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
                  I authorize locking <strong className="text-foreground">{formatCurrency(totalEscrow)}</strong> in escrow for worker payouts.
                </span>
              </label>

              <button
                type="button"
                disabled={!agreed || isSubmitting}
                onClick={handleLaunch}
                className="w-full h-12 rounded-xl bg-primary text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-primary/25 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isSubmitting ? (
                  <span>Locking Escrow & Launching...</span>
                ) : (
                  <>
                    <Rocket className="w-4 h-4" />
                    <span>Confirm & Lock Escrow Now</span>
                  </>
                )}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
