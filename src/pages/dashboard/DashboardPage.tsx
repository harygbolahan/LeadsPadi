import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { motion } from "framer-motion"
import { WalletSummaryCard } from "@/components/dashboard/WalletSummaryCard"
import { QuickCampaignCard } from "@/components/dashboard/QuickCampaignCard"
import { OrderGuideCard } from "@/components/dashboard/OrderGuideCard"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

export function DashboardPage() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash === "#order" || location.hash === "#order-section" || window.location.hash === "#order-section") {
      const el = document.getElementById("order-section")
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 150)
      }
    }
  }, [location.hash])
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-7"
    >


      {/* ── WALLET BALANCE & GREETINGS HERO CARD ─────────────────────────────── */}
      <motion.div variants={staggerItem}>
        <WalletSummaryCard />
      </motion.div>

      {/* ── CORE GOVIRAA ORDER WORKSPACE (7 cols Platform Order + 5 cols How to Order) ── */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column: Platform Selector & Order Configuration (7 Cols) */}
        <div id="order-section" className="lg:col-span-7 scroll-mt-24">
          <QuickCampaignCard />
        </div>

        {/* Right Column: How to order Step Guide (5 Cols) */}
        <div className="lg:col-span-5 sticky top-22">
          <OrderGuideCard />
        </div>
      </motion.div>

    
    </motion.div>
  )
}

export default DashboardPage
