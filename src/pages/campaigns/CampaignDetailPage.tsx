import { useState } from "react"
import { useParams, NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import {
  ArrowLeft, Pause, Play, Copy, XCircle, Zap, DollarSign, Users, Calendar,
  ExternalLink, Check, ShieldCheck, Globe, Clock, Activity, CheckCircle2
} from "lucide-react"
import { mockCampaigns } from "@/lib/mockData"
import { formatCurrency, formatNumber, formatDate, timeAgo } from "@/lib/utils"
import { CAMPAIGN_STATUS } from "@/lib/constants"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

// Mock worker submissions log for campaign details
const MOCK_WORKER_SUBMISSIONS = [
  { id: "sub-01", worker: "Worker #8492", country: "NG", action: "Follow & Like Verified", time: "5 mins ago", payout: "₦15.00" },
  { id: "sub-02", worker: "Worker #3910", country: "US", action: "Retweet Verified", time: "12 mins ago", payout: "₦15.00" },
  { id: "sub-03", worker: "Worker #1204", country: "GB", action: "Comment Submitted", time: "25 mins ago", payout: "₦15.00" },
  { id: "sub-04", worker: "Worker #7712", country: "NG", action: "Follow Verified", time: "42 mins ago", payout: "₦15.00" },
  { id: "sub-05", worker: "Worker #5591", country: "CA", action: "Engagement Verified", time: "1 hour ago", payout: "₦15.00" },
]

export function CampaignDetailPage() {
  const { id } = useParams()
  const [copied, setCopied] = useState(false)
  const campaign = mockCampaigns.find((c) => c.id === Number(id))

  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
        <p className="text-xl font-bold text-foreground">Campaign not found</p>
        <p className="text-xs text-muted-foreground max-w-sm">The campaign you are looking for does not exist or has been removed.</p>
        <NavLink to="/campaigns" className="text-primary text-xs font-bold hover:underline flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Campaign History
        </NavLink>
      </div>
    )
  }

  const status = CAMPAIGN_STATUS[campaign.status] || { label: campaign.status, bg: "bg-muted", color: "text-muted-foreground" }
  const progress = campaign.quantity > 0
    ? Math.min(100, Math.round((campaign.quantity_completed / campaign.quantity) * 100))
    : 0

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(campaign.target_url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Back Navigation */}
      <motion.div variants={staggerItem}>
        <NavLink to="/campaigns" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Campaign History
        </NavLink>
      </motion.div>

      {/* Hero Header Card */}
      <motion.div
        variants={staggerItem}
        className="bg-card rounded-3xl border border-border/80 p-6 sm:p-7 shadow-sm space-y-6 relative overflow-hidden group"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Campaign Title & Badges */}
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-brand-surface text-primary flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <PlatformIcon platform={campaign.platform} className="w-7 h-7" />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={cn("text-xs font-black px-2.5 py-0.5 border-0 rounded-md capitalize", status.bg, status.color)}>
                  {status.label}
                </Badge>
                <span className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider">
                  {campaign.platform} · {campaign.category}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight leading-snug">
                {campaign.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-0.5">
                <span className="flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" /> Created {formatDate(campaign.created_at)}
                </span>
                {campaign.start_date && (
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" /> Started {formatDate(campaign.start_date)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto flex-shrink-0">
            {campaign.status === "running" && (
              <button className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-warning bg-warning/10 rounded-xl hover:bg-warning/20 transition-colors">
                <Pause className="w-4 h-4" /> Pause Campaign
              </button>
            )}
            {campaign.status === "paused" && (
              <button className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-success bg-success/10 rounded-xl hover:bg-success/20 transition-colors">
                <Play className="w-4 h-4" /> Resume Campaign
              </button>
            )}
            <button className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-muted-foreground bg-muted/70 rounded-xl hover:bg-muted transition-colors">
              <Copy className="w-4 h-4" /> Duplicate
            </button>
            {["running", "paused", "pending"].includes(campaign.status) && (
              <button className="flex items-center gap-1.5 h-10 px-4 text-xs font-bold text-destructive bg-destructive/10 rounded-xl hover:bg-destructive/20 transition-colors">
                <XCircle className="w-4 h-4" /> Cancel
              </button>
            )}
          </div>
        </div>

        {/* Target URL Box */}
        <div className="bg-muted/40 border border-border/70 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground block">Target URL Link</span>
            <a
              href={campaign.target_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs sm:text-sm font-bold text-primary hover:underline truncate block mt-0.5"
            >
              {campaign.target_url}
            </a>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyUrl}
              className="flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-card border border-border/80 text-xs font-bold text-foreground hover:bg-muted transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" />
                  <span className="text-success">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
            <a
              href={campaign.target_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-card border border-border/80 text-muted-foreground hover:text-primary transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </motion.div>

      {/* Metrics Grid (4 Bento Cards) */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Fulfillment Progress */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-info" /> Fulfillment Rate
            </span>
            <span className="text-xs font-black text-foreground">{progress}%</span>
          </div>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatNumber(campaign.quantity_completed)}</p>
          <p className="text-xs font-semibold text-muted-foreground">Target: {formatNumber(campaign.quantity)} actions</p>
          <Progress value={progress} className="h-2 rounded-full mt-2" />
        </div>

        {/* Total Budget */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-primary" /> Campaign Budget
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(campaign.total_budget)}</p>
          <p className="text-xs font-semibold text-muted-foreground">Platform Fee: {formatCurrency(campaign.platform_fee)} (10%)</p>
          <p className="text-[11px] font-semibold text-primary">Worker Pool: {formatCurrency(campaign.total_budget - campaign.platform_fee)}</p>
        </div>

        {/* Escrow Locked */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-warning" /> Escrow Locked
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(campaign.escrow_locked)}</p>
          <p className="text-xs font-semibold text-muted-foreground">Worker Reward: {formatCurrency(campaign.reward_per_worker)} / action</p>
          <p className="text-[11px] font-semibold text-success">Fulfillment Guaranteed</p>
        </div>

        {/* Target Region */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-accent" /> Target Region
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">
            {campaign.target_countries?.length ? `${campaign.target_countries.length} Countries` : "Worldwide"}
          </p>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {campaign.target_countries?.length ? (
              campaign.target_countries.map((code) => (
                <span key={code} className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-bold text-foreground">
                  {code}
                </span>
              ))
            ) : (
              <span className="text-xs font-semibold text-muted-foreground">Global Worker Pool</span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Real-time Worker Fulfillment Feed */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Live Worker Fulfillment Log</span>
              <Activity className="w-4 h-4 text-primary animate-pulse" />
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Verified actions executed by real workers</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-success/10 text-success text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Auto Verified
          </span>
        </div>

        <div className="divide-y divide-border/60">
          {MOCK_WORKER_SUBMISSIONS.map((sub) => (
            <div key={sub.id} className="flex items-center justify-between gap-4 py-3.5 hover:bg-muted/30 transition-colors rounded-xl px-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-brand-surface text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
                  {sub.country}
                </div>
                <div>
                  <p className="text-xs font-extrabold text-foreground">{sub.worker}</p>
                  <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{sub.action}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-xs font-extrabold text-success">{sub.payout}</span>
                <span className="text-[10px] font-semibold text-muted-foreground block mt-0.5">{sub.time}</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
