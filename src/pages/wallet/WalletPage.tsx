import { useState } from "react"
import { motion } from "framer-motion"
import { Plus, Wallet as WalletIcon, ShieldAlert, ArrowUpRight, ArrowDownLeft, Receipt } from "lucide-react"
import { NavLink } from "react-router-dom"
import { useAuthStore } from "@/stores/authStore"
import { useWallet, useFeeComponents, useWalletTransactions } from "@/hooks/api/useWallet"
import { centsToAmount, formatCurrency, formatDate, cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { DedicatedAccountsSection } from "@/components/common/DedicatedAccountsSection"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/common/EmptyState"

function humanizeType(type: string) {
  return type
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ")
}

export function WalletPage() {
  const currency = useAuthStore((state) => state.user?.currency_code)

  const { data: wallet, isLoading: isWalletLoading } = useWallet()
  const { data: feeComponents } = useFeeComponents()
  const { data: recentActivity, isLoading: isActivityLoading } = useWalletTransactions({ per_page: 5 })

  const [isFundModalOpen, setIsFundModalOpen] = useState(false)

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Wallet</span>
            <WalletIcon className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Fund your wallet and spend it on campaigns</p>
        </div>
        <button
          type="button"
          onClick={() => setIsFundModalOpen(true)}
          className="flex items-center gap-2 h-11 px-5 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Fund Wallet
        </button>
      </motion.div>

      {wallet?.is_frozen && (
        <motion.div variants={staggerItem} className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Your wallet is frozen. Funding and campaign spend are affected — contact support.</span>
        </motion.div>
      )}

      {/* Balance Cards */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Available Balance", value: wallet?.available_balance_cents, tone: "text-primary" },
          { label: "Reserved (Committed)", value: wallet?.reserved_balance_cents, tone: "text-warning" },
          { label: "Lifetime Funded", value: wallet?.lifetime_funded_cents, tone: "text-success" },
          { label: "Lifetime Spent", value: wallet?.lifetime_spent_cents, tone: "text-foreground" },
        ].map((card) => (
          <div key={card.label} className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-3.5 sm:p-5 shadow-xs space-y-1.5">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              {card.label}
            </span>
            {isWalletLoading || !wallet ? (
              <Skeleton className="h-7 w-24 rounded-lg" />
            ) : (
              <p className={cn("text-base sm:text-2xl font-black tracking-tight", card.tone)}>
                {formatCurrency(centsToAmount(card.value ?? 0), currency)}
              </p>
            )}
          </div>
        ))}
      </motion.div>

      {/* Platform Fees */}
      {feeComponents && feeComponents.length > 0 && (
        <motion.div variants={staggerItem} className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 shadow-xs p-4 sm:p-5">
          <p className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">Platform Fees</p>
          <div className="flex flex-wrap gap-2">
            {feeComponents.map((fee) => (
              <span key={fee.code} className="text-[11px] font-semibold text-muted-foreground bg-muted/60 px-2.5 py-1.5 rounded-lg">
                {fee.display_name}:{" "}
                <span className="font-black text-foreground">
                  {fee.rate_type === "percentage"
                    ? `${Number(fee.rate_value)}%`
                    : formatCurrency(centsToAmount(Number(fee.rate_value)), currency)}
                </span>
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Dedicated Accounts */}
      <motion.div variants={staggerItem}>
        <DedicatedAccountsSection />
      </motion.div>

      {/* Recent Activity */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-border/60">
          <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary" /> Recent Activity
          </h3>
          <NavLink to="/transactions" className="text-[11px] font-bold text-primary hover:underline">
            View all
          </NavLink>
        </div>

        <div className="divide-y divide-border/60">
          {isActivityLoading ? (
            <div className="p-4 sm:p-6 space-y-3">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : !recentActivity || recentActivity.length === 0 ? (
            <EmptyState icon={<Receipt className="w-6 h-6" />} heading="No activity yet" subtext="Fund your wallet to get started." />
          ) : (
            recentActivity.map((tx) => {
              const isCredit = tx.direction === "credit"
              const Icon = isCredit ? ArrowUpRight : ArrowDownLeft
              return (
                <div key={tx.id} className="flex items-center gap-3 px-5 sm:px-6 py-3.5 sm:py-4">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-xl border flex items-center justify-center shrink-0",
                      isCredit ? "text-success bg-success/10 border-success/20" : "text-destructive bg-destructive/10 border-destructive/20",
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-foreground truncate">{humanizeType(tx.type)}</p>
                    <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground mt-0.5">{formatDate(tx.created_at)}</p>
                  </div>
                  <p className={cn("text-xs sm:text-sm font-black tracking-tight shrink-0", isCredit ? "text-success" : "text-foreground")}>
                    {isCredit ? "+" : "-"}{formatCurrency(centsToAmount(tx.amount_cents), currency)}
                  </p>
                </div>
              )
            })
          )}
        </div>
      </motion.div>

      {/* Fund Wallet Modal */}
      <FundWalletModal isOpen={isFundModalOpen} onClose={() => setIsFundModalOpen(false)} />
    </motion.div>
  )
}
