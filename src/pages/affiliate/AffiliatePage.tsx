import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
  Sparkles, DollarSign, Share2, Check, Copy, Users, CheckCircle2,
  MessageCircle, ExternalLink, Send, ShieldCheck, Gift, AlertCircle, Clock
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useReferral, useUpdateReferralCode, useReferralCommissions, useClaimReferralPayout } from "@/hooks/api/useReferral"
import { formatCurrency, centsToAmount, formatDate, cn } from "@/lib/utils"
import { ApiError } from "@/lib/apiClient"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { Skeleton } from "@/components/ui/skeleton"

function formatRate(bonus: { type: "flat" | "percentage"; value: number } | undefined, currency: string): string {
  if (!bonus) return "—"
  return bonus.type === "flat"
    ? formatCurrency(centsToAmount(bonus.value), currency)
    : `${(bonus.value / 100).toFixed(2)}%`
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  claimed: { label: "Claimed", className: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  paid: { label: "Paid", className: "bg-emerald-500/10 text-emerald-500" },
}

export function AffiliatePage() {
  const currency = useAuthStore((state) => state.user?.currency_code) ?? "NGN"

  const { data: referral, isLoading } = useReferral()
  const { data: commissionsPage, isLoading: isCommissionsLoading } = useReferralCommissions()
  const updateCode = useUpdateReferralCode()
  const claimPayout = useClaimReferralPayout()

  const [isEditingHandle, setIsEditingHandle] = useState(false)
  const [handleInput, setHandleInput] = useState("")
  const [handleError, setHandleError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [claimError, setClaimError] = useState<string | null>(null)
  const [claimedJustNow, setClaimedJustNow] = useState(false)

  useEffect(() => {
    if (referral?.referral_code) setHandleInput(referral.referral_code)
  }, [referral?.referral_code])

  const commissions = commissionsPage?.data ?? []
  const referralLink = referral?.referral_code
    ? `${window.location.origin}/register?ref=${referral.referral_code}`
    : ""

  const handleCopy = () => {
    if (!referralLink) return
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleSaveHandle = async () => {
    setHandleError(null)
    try {
      await updateCode.mutateAsync(handleInput)
      setIsEditingHandle(false)
    } catch (err) {
      setHandleError(err instanceof ApiError ? err.message : "Couldn't update your handle. Please try again.")
    }
  }

  const handleClaimPayout = async () => {
    setClaimError(null)
    try {
      await claimPayout.mutateAsync()
      setClaimedJustNow(true)
      setTimeout(() => setClaimedJustNow(false), 4000)
    } catch (err) {
      setClaimError(err instanceof ApiError ? err.message : "Couldn't claim payout. Please try again.")
    }
  }

  const shareText = encodeURIComponent(`Boost your social campaigns on CampaignHQ! Sign up with my link and get started: ${referralLink}`)
  const recurringRate = formatRate(referral?.program.recurring_commission, currency)
  const firstFundingRate = formatRate(referral?.program.first_funding_bonus, currency)

  if (isLoading || !referral) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)}
        </div>
      </div>
    )
  }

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
          Earn <span className="text-primary bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Cash Commission</span> on Every Referral Deposit.
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
          Invite agencies, creators, and brands to CampaignHQ. Earn {recurringRate} on every funding they make, deposited straight to your account.
        </p>
        {!referral.program.enabled && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>The referral program is not currently active. Links can still be shared, but commission won't accrue until it's enabled.</span>
          </div>
        )}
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
                <span className={cn(
                  "px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider",
                  referral.program.enabled ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground",
                )}>
                  {referral.program.enabled ? "Active & Earning" : "Inactive"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">Share this link to credit referrals directly to your partner account</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (isEditingHandle ? handleSaveHandle() : setIsEditingHandle(true))}
            disabled={updateCode.isPending}
            className="text-xs font-bold text-primary hover:underline self-start lg:self-auto disabled:opacity-60"
          >
            {isEditingHandle ? (updateCode.isPending ? "Saving..." : "Save Handle") : "Customize Handle"}
          </button>
        </div>

        {/* Link Input & Action Bar */}
        <div className="space-y-3">
          {isEditingHandle && (
            <div className="space-y-1.5 max-w-md">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-muted-foreground">Handle:</span>
                <input
                  type="text"
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
                  className="h-9 px-3 text-xs bg-muted border border-border rounded-xl font-mono text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-primary/40 w-full"
                  placeholder="custom_handle"
                />
              </div>
              {handleError && <p className="text-[11px] font-semibold text-destructive">{handleError}</p>}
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
        {/* Pending Commission Card */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-3 hover:border-primary/40 transition-colors col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">CLAIMABLE COMMISSION</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-success tracking-tight">
              {formatCurrency(centsToAmount(referral.pending_commission_cents), currency)}
            </p>
            <p className="text-[11px] font-bold text-muted-foreground mt-0.5">Ready to claim now</p>
          </div>
          {claimError && <p className="text-[11px] font-semibold text-destructive">{claimError}</p>}
          <button
            type="button"
            onClick={handleClaimPayout}
            disabled={claimPayout.isPending || referral.pending_commission_cents === 0}
            className="w-full h-9 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-emerald-700 active:scale-98 transition-all shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {claimPayout.isPending ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : claimedJustNow ? (
              <Check className="w-4 h-4 text-white" />
            ) : (
              <DollarSign className="w-3.5 h-3.5" />
            )}
            <span>{claimedJustNow ? "Payout Requested!" : claimPayout.isPending ? "Processing..." : "Claim Payout"}</span>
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
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{referral.referred_count} Accounts</p>
            <p className="text-[11px] font-bold text-success flex items-center gap-1 mt-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Signed up via your link
            </p>
          </div>
        </div>

        {/* Lifetime Paid */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">LIFETIME PAID</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              {formatCurrency(centsToAmount(referral.lifetime_paid_commission_cents), currency)}
            </p>
            <p className="text-[11px] font-semibold text-muted-foreground mt-1">Already credited to your wallet</p>
          </div>
        </div>

        {/* Commission Rate */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">COMMISSION RATE</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="space-y-0.5">
            <p className="text-lg font-black text-foreground tracking-tight">{recurringRate} <span className="text-[11px] font-semibold text-muted-foreground">recurring</span></p>
            {referral.program.first_funding_bonus.enabled && (
              <p className="text-[11px] font-bold text-success">+ {firstFundingRate} first deposit bonus</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Simplified 3-Step Program Guide */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="pb-2 border-b border-border/50">
          <h3 className="text-base font-black text-foreground tracking-tight">How the Partner Program Works</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Start earning cash commission in 3 simple steps</p>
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
              When your referred contacts register and fund their CampaignHQ account to launch campaigns.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-muted/40 border border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center">3</span>
              <h4 className="text-xs font-black text-foreground">Earn Cash Commission</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Commission accrues automatically on their deposits. Claim it as a payout anytime — an admin reviews and releases it to your wallet.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Referrals Performance Table */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center justify-between px-5 sm:px-6 py-5 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Commission Ledger</span>
              <Users className="w-4 h-4 text-primary" />
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Commission earned from advertisers you referred</p>
          </div>
        </div>

        {isCommissionsLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : commissions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <Clock className="w-6 h-6 text-muted-foreground" />
            <p className="text-sm font-bold text-foreground">No commission yet</p>
            <p className="text-xs text-muted-foreground max-w-xs">Share your link — commission appears here as soon as a referred advertiser funds their wallet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground font-extrabold uppercase text-[10px] tracking-wider bg-muted/30">
                  <th className="py-3.5 px-4 sm:px-6">Referred Advertiser</th>
                  <th className="py-3.5 px-4">Source</th>
                  <th className="py-3.5 px-4 text-right">Commission</th>
                  <th className="py-3.5 px-4 sm:px-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 font-medium">
                {commissions.map((c) => {
                  const status = STATUS_META[c.status]
                  return (
                    <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-4 px-4 sm:px-6">
                        <div>
                          <p className="font-black text-foreground text-sm">{c.referred_user?.name ?? "—"}</p>
                          <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{formatDate(c.created_at)}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-muted-foreground text-xs">
                        {c.source_type === "first_funding" ? "First Deposit" : "Recurring"}
                      </td>
                      <td className="py-4 px-4 text-right font-black text-success text-sm">
                        +{formatCurrency(centsToAmount(c.amount_cents), currency)}
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-center">
                        <span className={cn("inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black", status.className)}>
                          <CheckCircle2 className="w-3 h-3" /> {status.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
