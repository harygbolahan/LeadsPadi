import { motion } from "framer-motion"
import { TrendingUp, CheckCircle2, Award, ShieldCheck, Activity } from "lucide-react"

const LIVE_TICKER_ITEMS = [
  { text: "1,000 Nigerian Instagram Followers delivered", time: "just now" },
  { text: "2,500 X (Twitter) Likes & Retweets completed", time: "3 mins ago" },
  { text: "10,000 TikTok Video Views delivered", time: "6 mins ago" },
  { text: "500 Real Instagram Comments delivered", time: "8 mins ago" },
  { text: "1,500 YouTube Subscribers fulfilled", time: "12 mins ago" },
  { text: "3,000 Telegram Channel Members joined", time: "15 mins ago" },
]

export function LiveMetricsBar() {
  return (
    <section className="py-6 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
        className="rounded-[32px] bg-card border border-border p-6 sm:p-8 shadow-xl shadow-brand/5 dark:shadow-purple-950/20 space-y-6"
      >
        {/* Top Header Row with Status Pulse and Live Ticker */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-surface text-brand dark:bg-brand/20 flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="text-base font-bold text-foreground">
                Live Order Activity
              </h3>
              <p className="text-xs text-muted-foreground font-medium">
                Real orders fulfilling right now across Nigeria & Africa
              </p>
            </div>
          </div>

          {/* Real-time ticker pill with solid colors and icons */}
          <div className="flex items-center gap-2 overflow-hidden bg-brand-surface dark:bg-muted border border-brand-light dark:border-border rounded-full px-4 py-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase tracking-wider shrink-0">
              <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              Live Activity
            </span>
            <span className="text-muted-foreground text-xs">•</span>
            <div className="flex items-center gap-4 text-xs font-medium text-foreground overflow-hidden whitespace-nowrap">
              {LIVE_TICKER_ITEMS.slice(0, 3).map((item, idx) => (
                <span key={idx} className="flex items-center gap-1.5 shrink-0">
                  <span className="font-semibold">{item.text}</span>
                  <span className="text-[11px] text-muted-foreground font-normal">({item.time})</span>
                  {idx < 2 && <span className="text-muted-foreground/50 ml-2">•</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            whileHover={{ y: -4 }}
            className="p-4 sm:p-5 rounded-2xl bg-muted/40 border border-border text-center space-y-1 hover:border-brand transition-all shadow-2xs"
          >
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
              COMPLETED ORDERS
            </span>
            <span className="text-2xl sm:text-3xl font-black text-foreground block">
              12,450,000+
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> 100% Real Accounts
            </span>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="p-4 sm:p-5 rounded-2xl bg-muted/40 border border-border text-center space-y-1 hover:border-brand transition-all shadow-2xs"
          >
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
              TOTAL DELIVERED
            </span>
            <span className="text-2xl sm:text-3xl font-black text-brand block">
              ₦350M+
            </span>
            <span className="text-[11px] text-muted-foreground font-semibold flex items-center justify-center gap-1">
              Paid Easily in Naira
            </span>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="p-4 sm:p-5 rounded-2xl bg-muted/40 border border-border text-center space-y-1 hover:border-brand transition-all shadow-2xs"
          >
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
              MONEY-BACK PROMISE
            </span>
            <span className="text-2xl sm:text-3xl font-black text-foreground block">
              100%
            </span>
            <span className="text-[11px] text-brand font-semibold flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Zero Stories • Wallet Refund
            </span>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="p-4 sm:p-5 rounded-2xl bg-muted/40 border border-border text-center space-y-1 hover:border-brand transition-all shadow-2xs"
          >
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
              AVERAGE START TIME
            </span>
            <span className="text-2xl sm:text-3xl font-black text-foreground block">
              &lt; 2 Mins
            </span>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold flex items-center justify-center gap-1">
              <Award className="w-3 h-3" /> Fast & Automated
            </span>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
