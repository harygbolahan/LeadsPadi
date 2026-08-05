import { useState } from "react"
import { motion } from "framer-motion"
import { Plus, RefreshCw, ArrowUpRight, CheckCircle2, Lock, CreditCard, ShieldCheck, Zap } from "lucide-react"
import { mockWallet, mockTransactions } from "@/lib/mockData"
import { formatCurrency, formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { WalletSummaryCard } from "@/components/dashboard/WalletSummaryCard"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const PRESET_DEPOSITS = [5000, 10000, 25000, 50000, 100000]

export function WalletPage() {
  const { available_balance, escrow_balance, total_spent } = mockWallet
  const [depositAmount, setDepositAmount] = useState<number>(10000)
  const [isDepositing, setIsDepositing] = useState(false)
  const [depositSuccess, setDepositSuccess] = useState(false)

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsDepositing(true)
    await new Promise((r) => setTimeout(r, 1200))
    setIsDepositing(false)
    setDepositSuccess(true)
    setTimeout(() => setDepositSuccess(false), 3000)
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">Wallet & Funds</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage your available balance, lock escrow funds, and review deposit receipts
          </p>
        </div>
      </motion.div>

      {/* Top Hero Section: FinTech Wallet Card + Points & Quick Deposit Bento */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* FinTech Wallet Hero Card (7 Cols) */}
        <div className="lg:col-span-7">
          <WalletSummaryCard />
        </div>

        {/* Loyalty Points Bento Card (5 Cols) */}
        <div className="lg:col-span-5 bg-card rounded-3xl border border-border/80 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border/60">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center font-black">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-foreground tracking-tight">Reward Points</h3>
                <p className="text-xs text-muted-foreground">Earn 5% points on campaign top-ups</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
              350 PTS
            </span>
          </div>

          <div className="space-y-3">
            <div className="bg-brand-surface border border-brand-light/80 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block">CONVERTIBLE REWARDS</span>
                <span className="text-2xl font-black text-primary">350 <span className="text-xs text-muted-foreground font-medium">PTS</span></span>
              </div>
              <button
                type="button"
                className="w-10 h-10 rounded-xl bg-card border border-border/80 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-xs"
                title="Convert points to wallet cash"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-muted/40 rounded-xl p-3 border border-border/50">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-0.5">EXCHANGE RATE</span>
                <span className="font-extrabold text-primary">100 PTS = ₦2,000</span>
              </div>
              <div className="bg-muted/40 rounded-xl p-3 border border-border/50">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-0.5">MINIMUM CONVERT</span>
                <span className="font-extrabold text-foreground">100 PTS</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Deposit Form Card */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div>
            <h3 className="text-base sm:text-lg font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Instant Wallet Deposit</span>
              <ShieldCheck className="w-4 h-4 text-success" />
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Fund your wallet securely via Paystack or Flutterwave</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-success/10 text-success text-[10px] font-black uppercase tracking-wider">
            Zero Fee
          </span>
        </div>

        {depositSuccess ? (
          <div className="bg-success/10 border border-success/30 rounded-2xl p-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-success text-white flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-extrabold text-foreground">Deposit Successful!</h4>
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">{formatCurrency(depositAmount)}</strong> has been added to your available balance.
            </p>
          </div>
        ) : (
          <form onSubmit={handleDepositSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">Amount to Deposit (₦)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-sm">₦</span>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value))}
                  className="w-full h-12 pl-9 pr-4 text-sm sm:text-base bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-black transition-all"
                />
              </div>
            </div>

            {/* Presets */}
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-muted-foreground">Popular deposit amounts:</span>
              <div className="flex flex-wrap gap-2">
                {PRESET_DEPOSITS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDepositAmount(preset)}
                    className={cn(
                      "flex-1 min-w-[70px] h-9 text-xs font-extrabold rounded-xl border transition-all",
                      depositAmount === preset
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-muted/50 border-border/70 text-muted-foreground hover:border-primary hover:text-primary",
                    )}
                  >
                    {formatCurrency(preset)}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isDepositing}
              className="w-full h-12 rounded-xl bg-primary text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:bg-primary/90 transition-all active:scale-[0.99]"
            >
              {isDepositing ? (
                <span>Connecting to Gateway...</span>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Proceed to Pay {formatCurrency(depositAmount)}</span>
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>

      {/* Deposit History Table */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">Deposit History</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Verified deposit receipts and top-ups</p>
          </div>
          <span className="text-xs font-bold text-muted-foreground">Showing latest top-ups</span>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[650px]">
            <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 px-6 py-3 border-b border-border/60 text-[11px] font-black text-muted-foreground uppercase tracking-wider bg-muted/30">
              <span>Date & Gateway</span>
              <span className="w-32 text-right">Amount</span>
              <span className="w-28 text-center">Status</span>
              <span className="w-44 text-right">Reference</span>
            </div>

            <div className="divide-y divide-border/60">
              {mockTransactions
                .filter((tx) => tx.type === "deposit")
                .map((tx) => (
                  <div key={tx.id} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors">
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold text-foreground">{tx.description}</p>
                      <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{formatDate(tx.created_at)}</p>
                    </div>
                    <p className="w-32 text-right text-xs sm:text-sm font-black text-success">
                      +{formatCurrency(tx.amount)}
                    </p>
                    <div className="w-28 flex justify-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success/10 text-success text-[10px] font-black">
                        <CheckCircle2 className="w-3 h-3" /> Completed
                      </span>
                    </div>
                    <p className="w-44 text-right text-xs font-mono font-semibold text-muted-foreground truncate">
                      {tx.reference ?? `TX-${tx.id}`}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
