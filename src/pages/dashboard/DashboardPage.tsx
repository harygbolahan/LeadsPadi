import { motion } from "framer-motion"
import { QuickCampaignCard } from "@/components/dashboard/QuickCampaignCard"
import { OrderGuideCard } from "@/components/dashboard/OrderGuideCard"
import { CampaignPerformanceChart } from "@/components/dashboard/CampaignPerformanceChart"
import { CampaignStatusPieChart } from "@/components/dashboard/CampaignStatusPieChart"
import { RecentCampaignsTable } from "@/components/dashboard/RecentCampaignsTable"
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline"
import { RecentTransactions } from "@/components/dashboard/RecentTransactions"
import { WalletSummaryCard } from "@/components/dashboard/WalletSummaryCard"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

export function DashboardPage() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* ── FINTECH WALLET HERO CARD WITH EMBEDDED DASHBOARD HEADER ──────────── */}
      <motion.div variants={staggerItem}>
        <WalletSummaryCard />
      </motion.div>

      {/* ── CORE FEATURED BENTO ROW: Quick Builder & Analytics (7 cols + 5 cols) ── */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quick Builder Bento (7 Cols) */}
        <div className="lg:col-span-7">
          <QuickCampaignCard />
        </div>

        {/* Performance Chart & Order Guide Stack (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <CampaignPerformanceChart />
          <OrderGuideCard />
        </div>
      </motion.div>

      {/* ── ANALYTICS & ACTIVITY BENTO ROW (4 + 5 + 3 cols) ─────────────────── */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Status Donut Bento (4 Cols) */}
        <div className="lg:col-span-4">
          <CampaignStatusPieChart />
        </div>

        {/* Recent Campaigns Bento Table (5 Cols) */}
        <div className="lg:col-span-5">
          <RecentCampaignsTable />
        </div>

        {/* Live Activity Timeline Bento (3 Cols) */}
        <div className="lg:col-span-3">
          <ActivityTimeline />
        </div>
      </motion.div>

      {/* ── FULL LEDGER BENTO ROW: Recent Transactions (12 Cols) ─────────────── */}
      <motion.div variants={staggerItem}>
        <RecentTransactions />
      </motion.div>
    </motion.div>
  )
}
