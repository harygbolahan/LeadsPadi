import { motion } from "framer-motion"
import { QuickCampaignCard } from "@/components/dashboard/QuickCampaignCard"
import { OrderGuideCard } from "@/components/dashboard/OrderGuideCard"
import { CampaignPerformanceChart } from "@/components/dashboard/CampaignPerformanceChart"
import { RecentCampaignsTable } from "@/components/dashboard/RecentCampaignsTable"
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

      {/* ── RECENT CAMPAIGNS & TRANSACTIONS ROW ──────────────────────────────── */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentCampaignsTable />
        <RecentTransactions />
      </motion.div>
    </motion.div>
  )
}

