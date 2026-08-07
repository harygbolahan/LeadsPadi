import { useState } from "react"
import { motion } from "framer-motion"
import {
  Sparkles, DollarSign, Share2, Check, Copy, Users, CheckCircle2,
  Wallet, MessageCircle, ExternalLink, Send, ArrowUpRight, ShieldCheck, Gift
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const MOCK_REFERRALS = [
  { id: 1, user: "Alex Media Agency", registered: "2026-08-01", spend: 150000, earnings: 15000, status: "Active" },
  { id: 2, user: "Digital Surge Inc", registered: "2026-07-28", spend: 85000, earnings: 8500, status: "Active" },
  { id: 3, user: "Tobi Creative Studio", registered: "2026-07-20", spend: 32000, earnings: 3200, status: "Active" },
]

export function AffiliatePage() {
  const [affiliateHandle, setAffiliateHandle] = useState("oyekanmi_mubarak")
  const [isEditingHandle, setIsEditingHandle] = useState(false)
  const [copied, setCopied] = useState(false)
  const [payoutClaimed, setPayoutClaimed] = useState(false)
  const [isTransferring, setIsTransferring] = useState(false)

  const referralLink = `https://campaignhq.com/ref/${affiliateHandle || "partner"}`
  const totalEarnings = MOCK_REFERRALS.reduce((acc, curr) => acc + curr.earnings, 0)
  const totalSpend = MOCK_REFERRALS.reduce((acc, curr) => acc + curr.spend, 0)

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleTransferToWallet = () => {
    setIsTransferring(true)
    setTimeout(() => {
      setIsTransferring(false)
      setPayoutClaimed(true)
      setTimeout(() => setPayoutClaimed(false), 4000)
    }, 1000)
  }

  const shareText = encodeURIComponent(`Boost your social campaigns on CampaignHQ! Sign up with my link and get started: ${referralLink}`)

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-12"
    >
      {/* Header Banner */}
      <motion.div variants={staggerItem} className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black">
          <Sparkles className="w-3.5 h-3.5" /> Exclusive Partner & Referral Program
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
          Earn <span className="text-primary bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">10% Lifetime Cash</span> on Every Referral Deposit.
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
          Invite agencies, creators, and brands to CampaignHQ. Earn 10% recurring cash commissions on every wallet deposit they make, deposited straight to your account.
        </p>
      </motion.div>

      {/* Referral Link & Social Sharing Hero Card */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-foreground">Your Referral Link</h3>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-wider">
                  Active & Earning
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">Share this link to credit referrals directly to your partner account</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingHandle(!isEditingHandle)}
            className="text-xs font-bold text-primary hover:underline self-start lg:self-auto"
          >
            {isEditingHandle ? "Save Handle" : "Customize Handle"}
          </button>
        </div>

        {/* Link Input & Action Bar */}
        <div className="space-y-3">
          {isEditingHandle && (
            <div className="flex items-center gap-2 max-w-md">
              <span className="text-xs font-bold text-muted-foreground">Handle:</span>
              <input
                type="text"
                value={affiliateHandle}
                onChange={(e) => setAffiliateHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                className="h-9 px-3 text-xs bg-muted border border-border rounded-xl font-mono text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/40 w-full"
                placeholder="custom_handle"
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              readOnly
              value={referralLink}
              className="flex-1 h-12 px-4 text-xs sm:text-sm bg-muted/60 border border-border/80 rounded-2xl font-mono text-primary font-bold focus:outline-none truncate select-all"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="h-12 px-6 rounded-2xl bg-primary text-white font-black text-xs flex items-center justify-center gap-2 hover:bg-primary/90 active:scale-98 transition-all shadow-md shadow-primary/20 shrink-0"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "Copied to Clipboard!" : "Copy Link"}</span>
            </button>
          </div>
        </div>

        {/* Quick Social Sharing Buttons */}
        <div className="pt-2 border-t border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="font-extrabold text-muted-foreground uppercase tracking-wider text-[10px]">Quick Share:</span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://api.whatsapp.com/send?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 font-bold hover:bg-emerald-500/20 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-500 font-bold hover:bg-sky-500/20 transition-colors"
            >
              <Send className="w-3.5 h-3.5" /> X / Twitter
            </a>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 text-blue-500 font-bold hover:bg-blue-500/20 transition-colors"
            >
              <Send className="w-3.5 h-3.5" /> Telegram
            </a>
            <a
              href={`mailto:?subject=Join CampaignHQ&body=${shareText}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted text-muted-foreground font-bold hover:bg-muted/80 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Email
            </a>
          </div>
        </div>
      </motion.div>

      {/* Earnings KPI Bento Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Earnings Card */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-3 hover:border-primary/40 transition-colors col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TOTAL COMMISSION</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-success tracking-tight">{formatCurrency(totalEarnings)}</p>
            <p className="text-[11px] font-bold text-muted-foreground mt-0.5">10% recurring cash rewards</p>
          </div>
          <button
            type="button"
            onClick={handleTransferToWallet}
            disabled={isTransferring}
            className="w-full h-9 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-emerald-700 active:scale-98 transition-all shadow-xs"
          >
            {isTransferring ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : payoutClaimed ? (
              <Check className="w-4 h-4 text-white" />
            ) : (
              <Wallet className="w-3.5 h-3.5" />
            )}
            <span>{payoutClaimed ? "Transferred to Wallet!" : isTransferring ? "Processing..." : "Transfer to Wallet"}</span>
          </button>
        </div>

        {/* Referred Advertisers Card */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">REFERRED ADVERTISERS</span>
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{MOCK_REFERRALS.length} Accounts</p>
            <p className="text-[11px] font-bold text-success flex items-center gap-1 mt-1">
              <ShieldCheck className="w-3.5 h-3.5" /> All active & verified
            </p>
          </div>
        </div>

        {/* Total Referred Volume */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">REFERRED TOP-UPS</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{formatCurrency(totalSpend)}</p>
            <p className="text-[11px] font-semibold text-muted-foreground mt-1">Cumulative advertiser spend</p>
          </div>
        </div>

        {/* Commission Rate */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">COMMISSION RATE</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">10.0%</p>
            <p className="text-[11px] font-bold text-success mt-1">Lifetime on every deposit</p>
          </div>
        </div>
      </motion.div>

      {/* Simplified 3-Step Program Guide */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="pb-2 border-b border-border/50">
          <h3 className="text-base font-black text-foreground tracking-tight">How the Partner Program Works</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Start earning lifetime cash in 3 simple steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-primary text-white font-black text-xs flex items-center justify-center">1</span>
              <h4 className="text-xs font-black text-foreground">Share Your Unique Link</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Copy your personalized referral URL and share it with brands, agencies, and marketers.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-muted/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-primary text-white font-black text-xs flex items-center justify-center">2</span>
              <h4 className="text-xs font-black text-foreground">Advertiser Deposits Funds</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When your referred contacts register and top up their CampaignHQ wallet to launch campaigns.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-muted/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center">3</span>
              <h4 className="text-xs font-black text-foreground">Get 10% Cash Automatically</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Instantly earn 10% of their deposit value. Transfer earnings straight to your wallet anytime.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Referrals Performance Table */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center justify-between px-5 sm:px-6 py-5 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Referral Network Ledger</span>
              <Users className="w-4 h-4 text-primary" />
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Advertisers registered via your partner link</p>
          </div>
          <span className="text-xs font-bold text-success bg-success/10 px-3 py-1 rounded-xl">
            10% Cash Reward Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground font-extrabold uppercase text-[10px] tracking-wider bg-muted/30">
                <th className="py-3.5 px-4 sm:px-6">Advertiser Account</th>
                <th className="py-3.5 px-4 text-right">Total Top-Ups</th>
                <th className="py-3.5 px-4 text-right">Your Earnings (10%)</th>
                <th className="py-3.5 px-4 sm:px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {MOCK_REFERRALS.map((ref) => (
                <tr key={ref.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-4 px-4 sm:px-6">
                    <div>
                      <p className="font-black text-foreground text-sm">{ref.user}</p>
                      <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">Joined {ref.registered}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right font-bold text-foreground text-sm">
                    {formatCurrency(ref.spend)}
                  </td>
                  <td className="py-4 px-4 text-right font-black text-success text-sm">
                    +{formatCurrency(ref.earnings)}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-center">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black">
                      <CheckCircle2 className="w-3 h-3" /> {ref.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}
