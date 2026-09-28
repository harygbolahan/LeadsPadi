import { useState } from "react"
import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { formatCurrency, formatNumber } from "@/lib/utils"
import { useAuthStore } from "@/stores/authStore"

interface CampaignCalculatorProps {
  selectedPlatform: string
  onPlatformChange: (id: string) => void
}

const PLATFORMS_DATA = [
  { id: "instagram", name: "Instagram", defaultRate: 20, actions: "Followers & Likes" },
  { id: "twitter", name: "Twitter / X", defaultRate: 15, actions: "Retweets & Likes" },
  { id: "youtube", name: "YouTube", defaultRate: 35, actions: "Subscribers & Views" },
  { id: "tiktok", name: "TikTok", defaultRate: 18, actions: "Followers & Views" },
  { id: "telegram", name: "Telegram", defaultRate: 12, actions: "Channel Members" },
  { id: "facebook", name: "Facebook", defaultRate: 25, actions: "Page Likes & Shares" },
]

export function CampaignCalculator({
  selectedPlatform,
  onPlatformChange,
}: CampaignCalculatorProps) {
  const { isAuthenticated } = useAuthStore()
  const [calcQuantity, setCalcQuantity] = useState(2500)
  const [calcRate, setCalcRate] = useState(20)

  const handlePlatformSelect = (platId: string) => {
    onPlatformChange(platId)
    const plat = PLATFORMS_DATA.find((p) => p.id === platId)
    if (plat) {
      setCalcRate(plat.defaultRate)
    }
  }

  const calcTotal = calcQuantity * calcRate

  return (
    <section id="calculator" className="py-20 sm:py-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4 max-w-2xl mx-auto mb-14"
      >
        <span className="inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase bg-brand-surface text-brand dark:bg-brand/20 border border-brand-light dark:border-brand/30">
          Transparent Pricing
        </span>
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
          Transparent Pricing. Zero Stories.
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
          Calculate your campaign cost in Naira before you spend a single kobo. What you see is what you pay — no hidden charges.
        </p>
      </motion.div>

      {/* Main Calculator Card with Solid Colors */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
        className="rounded-[36px] sm:rounded-[44px] bg-card border border-border p-6 sm:p-10 lg:p-12 shadow-xl shadow-brand/5 dark:shadow-purple-950/20 space-y-10"
      >
        {/* Step 1: Platform Selection Tabs */}
        <div className="space-y-3 text-left">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center text-[10px] font-black">
              1
            </span>
            <span>Select Platform</span>
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {PLATFORMS_DATA.map((plat) => {
              const isSelected = selectedPlatform === plat.id
              return (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() => handlePlatformSelect(plat.id)}
                  className={`p-3.5 rounded-2xl border text-left space-y-1.5 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "border-brand bg-brand-surface text-foreground shadow-sm font-bold"
                      : "border-border bg-muted/40 hover:border-brand-light hover:bg-muted font-medium text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <PlatformIcon platform={plat.id} className="w-4 h-4" />
                    <span className="text-xs font-bold truncate">{plat.name}</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground block">
                    ₦{plat.defaultRate}.00 / unit
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Step 2 & 3: Sliders and Live Quote Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
          
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-7 text-left">
            {/* Quantity Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-bold">
                <span className="text-foreground">Target Volume (Followers, Likes or Views)</span>
                <span className="px-3 py-1 rounded-xl bg-brand-surface dark:bg-brand/20 text-brand font-black text-sm border border-brand-light dark:border-brand/30">
                  {formatNumber(calcQuantity)} Units
                </span>
              </div>

              {/* Quantity Presets */}
              <div className="flex items-center gap-2 flex-wrap pt-1">
                {[500, 1000, 2500, 5000, 10000, 25000].map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setCalcQuantity(qty)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      calcQuantity === qty
                        ? "bg-brand text-white border-brand shadow-xs"
                        : "bg-muted/50 text-muted-foreground border-border hover:border-brand hover:text-foreground"
                    }`}
                  >
                    {qty >= 1000 ? `${qty / 1000}k` : qty}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min={100}
                max={50000}
                step={100}
                value={calcQuantity}
                onChange={(e) => setCalcQuantity(Number(e.target.value))}
                className="w-full h-2.5 bg-muted rounded-lg appearance-none cursor-pointer accent-brand"
              />
              <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
                <span>100 units</span>
                <span>25,000 units</span>
                <span>50,000 units</span>
              </div>
            </div>

            {/* Rate Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-bold">
                <span className="text-foreground">Unit Rate (Price per Action)</span>
                <span className="px-3 py-1 rounded-xl bg-brand-surface dark:bg-brand/20 text-brand font-black text-sm border border-brand-light dark:border-brand/30">
                  ₦{calcRate}.00 / action
                </span>
              </div>

              <input
                type="range"
                min={10}
                max={100}
                step={1}
                value={calcRate}
                onChange={(e) => setCalcRate(Number(e.target.value))}
                className="w-full h-2.5 bg-muted rounded-lg appearance-none cursor-pointer accent-brand"
              />
              <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
                <span>₦10.00 (Affordable)</span>
                <span>₦50.00 (Express Delivery)</span>
                <span>₦100.00</span>
              </div>
            </div>

            {/* Value Guarantees list */}
            <div className="pt-2 flex flex-wrap items-center gap-6 text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> 100% Real Active Users
              </span>
              <span className="flex items-center gap-1.5 text-brand">
                <ShieldCheck className="w-4 h-4" /> Unfilled Orders Refundable
              </span>
            </div>
          </div>

          {/* Right Live Quote Summary Box with Solid Colors */}
          <div className="lg:col-span-5 rounded-[30px] bg-brand-surface dark:bg-card border border-brand-light dark:border-border p-6 sm:p-7 space-y-5 shadow-sm text-left">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Estimated Total Cost
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full">
                <Zap className="w-3 h-3 fill-current" /> Starts in Minutes
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Selected Platform:</span>
                <span className="font-bold text-foreground capitalize">
                  {selectedPlatform}
                </span>
              </div>
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Target Volume:</span>
                <span className="font-bold text-foreground">
                  {formatNumber(calcQuantity)} Actions
                </span>
              </div>
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Rate per Action:</span>
                <span className="font-bold text-foreground">
                  ₦{calcRate}.00
                </span>
              </div>
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Delivery Starts:</span>
                <span className="font-bold text-foreground">
                  Within 2 - 5 mins
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-between items-center">
              <span className="text-xs font-black uppercase text-muted-foreground">
                TOTAL IN NAIRA
              </span>
              <span className="text-3xl font-black text-brand tracking-tight">
                {formatCurrency(calcTotal)}
              </span>
            </div>

            <NavLink
              to={isAuthenticated ? "/campaigns/new" : "/register"}
              className="w-full h-12 rounded-2xl bg-brand text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand/25 hover:bg-brand-hover transition-all active:scale-[0.98]"
            >
              <span>Get Started with This</span>
              <ArrowUpRight className="w-4 h-4" />
            </NavLink>
          </div>

        </div>

      </motion.div>
    </section>
  )
}
