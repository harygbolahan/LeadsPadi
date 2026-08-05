import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { Download, Search, Receipt, ArrowUpRight, ArrowDownLeft, RotateCcw, Lock, Unlock, X } from "lucide-react"
import { mockTransactions } from "@/lib/mockData"
import { formatCurrency, formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { TransactionType } from "@/types"
import { Badge } from "@/components/ui/badge"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const TX_CONFIG: Record<TransactionType, { icon: typeof ArrowUpRight; color: string; label: string }> = {
  deposit: { icon: ArrowUpRight, color: "text-success bg-success/10 border-success/20", label: "Deposit" },
  debit: { icon: ArrowDownLeft, color: "text-destructive bg-destructive/10 border-destructive/20", label: "Debit" },
  refund: { icon: RotateCcw, color: "text-info bg-info/10 border-info/20", label: "Refund" },
  escrow_lock: { icon: Lock, color: "text-warning bg-warning/10 border-warning/20", label: "Escrow Lock" },
  escrow_release: { icon: Unlock, color: "text-success bg-success/10 border-success/20", label: "Escrow Release" },
}

const FILTERS = ["All", "Deposits", "Debits", "Escrow", "Refunds"] as const
type FilterType = (typeof FILTERS)[number]

export function TransactionsPage() {
  const [filter, setFilter] = useState<FilterType>("All")
  const [search, setSearch] = useState("")

  const filteredTransactions = useMemo(() => {
    return mockTransactions.filter((tx) => {
      let matchesType = true
      if (filter === "Deposits") matchesType = tx.type === "deposit"
      if (filter === "Debits") matchesType = tx.type === "debit"
      if (filter === "Escrow") matchesType = tx.type === "escrow_lock" || tx.type === "escrow_release"
      if (filter === "Refunds") matchesType = tx.type === "refund"

      const matchesSearch = tx.description.toLowerCase().includes(search.toLowerCase()) ||
        (tx.reference && tx.reference.toLowerCase().includes(search.toLowerCase()))
      return matchesType && matchesSearch
    })
  }, [filter, search])

  // Summary Metrics
  const stats = useMemo(() => {
    const deposits = mockTransactions.filter((t) => t.type === "deposit").reduce((s, t) => s + t.amount, 0)
    const debits = mockTransactions.filter((t) => t.type === "debit").reduce((s, t) => s + Math.abs(t.amount), 0)
    const escrow = mockTransactions.filter((t) => t.type === "escrow_lock").reduce((s, t) => s + Math.abs(t.amount), 0)
    return { deposits, debits, escrow }
  }, [])

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Transaction Ledger</span>
            <Receipt className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Audit history of all wallet deposits, campaign debits, escrow locks, and refunds
          </p>
        </div>

        <button
          type="button"
          className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-primary" /> Export Statement (CSV)
        </button>
      </motion.div>

      {/* Top Summary KPI Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-success" /> Total Deposits
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(stats.deposits)}</p>
          <span className="text-[11px] font-semibold text-success">Verified Top-Ups</span>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <ArrowDownLeft className="w-3.5 h-3.5 text-destructive" /> Total Campaign Debits
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(stats.debits)}</p>
          <span className="text-[11px] font-semibold text-muted-foreground">Fulfillment Expenditures</span>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-warning" /> Escrow Locks
          </span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(stats.escrow)}</p>
          <span className="text-[11px] font-semibold text-warning">Locked in Active Orders</span>
        </div>
      </motion.div>

      {/* Main Ledger Table Container */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-6 py-4 border-b border-border/60">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by description or reference ID..."
              className="w-full h-10 pl-10 pr-9 text-xs bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all font-medium"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/40 text-xs overflow-x-auto">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 font-extrabold rounded-lg transition-all whitespace-nowrap",
                  filter === f
                    ? "bg-primary text-white shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-3 border-b border-border/60 text-[11px] font-black text-muted-foreground uppercase tracking-wider bg-muted/30">
              <span>Transaction Description & Ref</span>
              <span className="w-28 text-center">Type</span>
              <span className="w-28 text-right">Amount</span>
              <span className="w-32 text-right">Balance After</span>
              <span className="w-28 text-right">Date</span>
            </div>

            <div className="divide-y divide-border/60">
              {filteredTransactions.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  No transactions match your search filter.
                </div>
              ) : (
                filteredTransactions.map((tx) => {
                  const config = TX_CONFIG[tx.type] || TX_CONFIG.debit
                  const Icon = config.icon
                  const isPositive = tx.type === "deposit" || tx.type === "refund" || tx.type === "escrow_release"

                  return (
                    <div
                      key={tx.id}
                      className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-2xl border flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform",
                            config.color,
                          )}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-extrabold text-foreground truncate">{tx.description}</p>
                          <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-md uppercase tracking-wider mt-0.5 inline-block font-mono">
                            {tx.reference ?? `TX-${tx.id}`}
                          </span>
                        </div>
                      </div>

                      <div className="w-28 flex justify-center">
                        <Badge className={cn("text-[10px] font-extrabold px-2.5 py-0.5 border-0 rounded-md capitalize", config.color)}>
                          {config.label}
                        </Badge>
                      </div>

                      <div className="w-28 text-right">
                        <p className={cn("text-xs sm:text-sm font-black tracking-tight", isPositive ? "text-success" : "text-foreground")}>
                          {isPositive ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}
                        </p>
                      </div>

                      <div className="w-32 text-right">
                        <p className="text-xs font-bold text-muted-foreground">{formatCurrency(tx.balance_after)}</p>
                      </div>

                      <div className="w-28 text-right">
                        <p className="text-xs font-semibold text-muted-foreground">
                          {formatDate(tx.created_at, { month: "short", day: "numeric" })}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Pagination Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/60 text-xs font-semibold text-muted-foreground bg-muted/20">
              <span>Showing {filteredTransactions.length} of {mockTransactions.length} transactions</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
