import { useState } from "react"
import { motion } from "framer-motion"
import { Sparkles, DollarSign, Share2, BarChart2, Zap, Check, Copy, Users, CheckCircle2 } from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const MOCK_REFERRALS = [
  { id: 1, user: "Alex Media Agency", registered: "2026-08-01", spend: 150000, earnings: 15000, status: "Active" },
  { id: 2, user: "Digital Surge Inc", registered: "2026-07-28", spend: 85000, earnings: 8500, status: "Active" },
  { id: 3, user: "Tobi Creative Studio", registered: "2026-07-20", spend: 32000, earnings: 3200, status: "Active" },
]

export function AffiliatePage() {
  const [affiliateName, setAffiliateName] = useState("oyekanmi_mubarak")
  const [registered, setRegistered] = useState(true)
  const [copied, setCopied] = useState(false)

  const referralLink = `https://campaignhq.com/ref/${affiliateName || "partner"}`

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (!affiliateName) return
    setRegistered(true)
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-6xl mx-auto"
    >
      {/* Top Banner Header */}
      <motion.div variants={staggerItem} className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surface border border-brand-light text-primary text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" /> Exclusive Partner & Affiliate Program
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
          Become a <span className="text-primary bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">CampaignHQ</span> Partner & Earn 10%.
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
          Promote the leading campaign marketplace. Earn up to 10% recurring commissions on every advertiser deposit made through your unique referral link.
        </p>
      </motion.div>

      {/* Grid: 7 Cols Benefits + 5 Cols Link Widget */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Benefits Grid (7 Cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center font-black">
              <DollarSign className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-black text-foreground">10% Recurring Commission</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Earn 10% on every wallet top-up made by advertisers you refer for life.
            </p>
          </div>

          <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center font-black">
              <Share2 className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-foreground">Personalized Ref Link</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Custom referral URL to share across social networks, blogs, and channels.
            </p>
          </div>

          <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center font-black">
              <BarChart2 className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-foreground">Live Analytics Ledger</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Track referral registrations, wallet deposits, and payout balances in real time.
            </p>
          </div>

          <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center font-black">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-foreground">Instant Payouts</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Transfer earned commission straight to your available wallet balance anytime.
            </p>
          </div>
        </div>

        {/* Affiliate Link & Registration Card (5 Cols) */}
        <div className="lg:col-span-5 bg-card rounded-3xl border border-border/80 p-6 sm:p-7 shadow-sm space-y-5">
          {registered ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-success/10 text-success flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-foreground">Partner Link Active</h3>
                    <p className="text-[11px] text-muted-foreground">Ready to share & earn</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-success/10 text-success text-[10px] font-extrabold">
                  Verified
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Your Referral Link</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={referralLink}
                    className="flex-1 h-11 px-3.5 text-xs bg-brand-surface border border-brand-light rounded-xl font-mono text-primary font-bold focus:outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="h-11 px-4 rounded-xl bg-primary text-white font-bold text-xs flex items-center gap-1.5 hover:bg-primary/90 transition-all flex-shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? "Copied!" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-muted/40 p-3 rounded-2xl border border-border/50">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">REFERRED ADVERTISERS</span>
                  <span className="text-xl font-black text-foreground">3 Accounts</span>
                </div>
                <div className="bg-muted/40 p-3 rounded-2xl border border-border/50">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">COMMISSION EARNED</span>
                  <span className="text-xl font-black text-success">₦26,700</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <h3 className="text-base font-black text-foreground">Partner Registration</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Pick a unique identifier for your referral link</p>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Affiliate Handle</label>
                <input
                  type="text"
                  required
                  value={affiliateName}
                  onChange={(e) => setAffiliateName(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                  placeholder="e.g. oyekanmi_mubarak"
                  className="w-full h-11 px-4 text-xs bg-muted/50 border border-border/80 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all"
              >
                Activate Referral Link
              </button>
            </form>
          )}
        </div>
      </motion.div>

      {/* Referrals Performance Table */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Referral Network Ledger</span>
              <Users className="w-4 h-4 text-primary" />
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Advertisers registered via your partner link</p>
          </div>
          <span className="text-xs font-bold text-muted-foreground">10% Commission Active</span>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[650px]">
            <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 px-6 py-3 border-b border-border/60 text-[11px] font-black text-muted-foreground uppercase tracking-wider bg-muted/30">
              <span>Advertiser Name</span>
              <span className="w-32 text-right">Total Top-Ups</span>
              <span className="w-32 text-right">Your Earnings (10%)</span>
              <span className="w-28 text-center">Status</span>
            </div>

            <div className="divide-y divide-border/60">
              {MOCK_REFERRALS.map((ref) => (
                <div key={ref.id} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors">
                  <div>
                    <p className="text-xs sm:text-sm font-extrabold text-foreground">{ref.user}</p>
                    <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">Joined {ref.registered}</p>
                  </div>
                  <p className="w-32 text-right text-xs sm:text-sm font-bold text-foreground">
                    {formatCurrency(ref.spend)}
                  </p>
                  <p className="w-32 text-right text-xs sm:text-sm font-black text-success">
                    +{formatCurrency(ref.earnings)}
                  </p>
                  <div className="w-28 flex justify-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success/10 text-success text-[10px] font-black">
                      {ref.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
