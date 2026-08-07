import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Download, Search, Receipt, ArrowUpRight, ArrowDownLeft, RotateCcw, X, ChevronRight, Copy, Check, ExternalLink } from "lucide-react"
import { NavLink } from "react-router-dom"
import { mockTransactions } from "@/lib/mockData"
import { formatCurrency, formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { Transaction, TransactionType } from "@/types"
import { Badge } from "@/components/ui/badge"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const TX_CONFIG: Record<TransactionType, { icon: typeof ArrowUpRight; color: string; label: string }> = {
  deposit: { icon: ArrowUpRight, color: "text-success bg-success/10 border-success/20", label: "Deposit" },
  debit: { icon: ArrowDownLeft, color: "text-destructive bg-destructive/10 border-destructive/20", label: "Debit" },
  refund: { icon: RotateCcw, color: "text-info bg-info/10 border-info/20", label: "Refund" },
}

const FILTERS = ["All", "Deposits", "Debits", "Refunds"] as const
type FilterType = (typeof FILTERS)[number]

export function TransactionsPage() {
  const [filter, setFilter] = useState<FilterType>("All")
  const [search, setSearch] = useState("")
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)
  const [copiedRef, setCopiedRef] = useState(false)

  const filteredTransactions = useMemo(() => {
    return mockTransactions.filter((tx) => {
      let matchesType = true
      if (filter === "Deposits") matchesType = tx.type === "deposit"
      if (filter === "Debits") matchesType = tx.type === "debit"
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
    return { deposits, debits }
  }, [])

  const copyReference = (refText: string) => {
    navigator.clipboard.writeText(refText)
    setCopiedRef(true)
    setTimeout(() => setCopiedRef(false), 2000)
  }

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
            Audit history of all wallet deposits, campaign debits, and refunds
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert("Statement export generated and downloaded.")}
          className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-primary" /> Export Statement (CSV)
        </button>
      </motion.div>

      {/* Top Summary KPI Grid (Responsive 2-col Grid) */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-3.5 sm:p-5 shadow-xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Deposits
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-success/10 text-success flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-base sm:text-2xl font-black text-foreground tracking-tight">{formatCurrency(stats.deposits)}</p>
            <span className="text-[10px] sm:text-xs font-semibold text-success">Verified Top-Ups</span>
          </div>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-3.5 sm:p-5 shadow-xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Debits
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-base sm:text-2xl font-black text-foreground tracking-tight">{formatCurrency(stats.debits)}</p>
            <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground">Campaign Spend</span>
          </div>
        </div>
      </motion.div>

      {/* Main Ledger Table Container */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-border/60">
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

        {/* Mobile Cards View (block md:hidden) */}
        <div className="block md:hidden divide-y divide-border/60">
          {filteredTransactions.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No transactions match your search filter.
            </div>
          ) : (
            filteredTransactions.map((tx) => {
              const config = TX_CONFIG[tx.type] || TX_CONFIG.debit
              const Icon = config.icon
              const isPositive = tx.type === "deposit" || tx.type === "refund"

              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setSelectedTx(tx)}
                  className="w-full text-left p-4 hover:bg-muted/40 transition-colors flex items-center justify-between gap-3 group"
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
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-extrabold text-foreground truncate">{tx.description}</p>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-semibold">
                        <span>{formatDate(tx.created_at, { month: "short", day: "numeric" })}</span>
                        <span>•</span>
                        <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-[9px] uppercase">
                          {tx.reference ? tx.reference.substring(0, 10) : `#${tx.id}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 flex items-center gap-2">
                    <div>
                      <p className={cn("text-xs font-black tracking-tight", isPositive ? "text-success" : "text-foreground")}>
                        {isPositive ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}
                      </p>
                      <span className="text-[10px] font-bold text-muted-foreground block">
                        Bal: {formatCurrency(tx.balance_after)}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Desktop Table View (hidden md:block) */}
        <div className="hidden md:block overflow-x-auto">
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
                  const isPositive = tx.type === "deposit" || tx.type === "refund"

                  return (
                    <div
                      key={tx.id}
                      onClick={() => setSelectedTx(tx)}
                      className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors group cursor-pointer"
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
              <span className="text-[11px] font-bold text-primary">Click any row for full receipt details</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Transaction Details Slide-Over Drawer */}
      <AnimatePresence>
        {selectedTx && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTx(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Slide-over Drawer Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-md bg-card h-full z-10 flex flex-col border-l border-border/80 shadow-2xl overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-border/60 bg-muted/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Receipt className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-foreground">Transaction Details</h3>
                    <p className="text-[11px] text-muted-foreground">ID #{selectedTx.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTx(null)}
                  className="w-8 h-8 rounded-xl border border-border/80 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-6 space-y-6 flex-1">
                {/* Hero Amount Banner */}
                <div className="text-center p-6 rounded-3xl bg-muted/30 border border-border/60 space-y-2">
                  <Badge className={cn("text-[10px] font-extrabold px-3 py-1 border-0 uppercase rounded-full", (TX_CONFIG[selectedTx.type] || TX_CONFIG.debit).color)}>
                    {(TX_CONFIG[selectedTx.type] || TX_CONFIG.debit).label}
                  </Badge>
                  <p className={cn("text-3xl sm:text-4xl font-black tracking-tight", selectedTx.type === "deposit" || selectedTx.type === "refund" ? "text-success" : "text-foreground")}>
                    {selectedTx.type === "deposit" || selectedTx.type === "refund" ? "+" : ""}{formatCurrency(Math.abs(selectedTx.amount))}
                  </p>
                  <p className="text-xs text-muted-foreground font-semibold">Status: <span className="text-success font-extrabold">Completed</span></p>
                </div>

                {/* Info Fields Group */}
                <div className="space-y-3 bg-card border border-border/70 rounded-2xl p-4 text-xs">
                  <div className="flex justify-between items-start py-2 border-b border-border/40 gap-3">
                    <span className="text-muted-foreground font-semibold min-w-[100px]">Description</span>
                    <span className="font-extrabold text-foreground text-right">{selectedTx.description}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-border/40 gap-3">
                    <span className="text-muted-foreground font-semibold">Reference Ref</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-foreground bg-muted px-2 py-0.5 rounded text-[11px]">
                        {selectedTx.reference ?? `TX-${selectedTx.id}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyReference(selectedTx.reference ?? `TX-${selectedTx.id}`)}
                        className="text-muted-foreground hover:text-primary p-1 transition-colors"
                        title="Copy reference code"
                      >
                        {copiedRef ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-border/40">
                    <span className="text-muted-foreground font-semibold">Balance After</span>
                    <span className="font-extrabold text-foreground">{formatCurrency(selectedTx.balance_after)}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-border/40">
                    <span className="text-muted-foreground font-semibold">Date & Time</span>
                    <span className="font-semibold text-foreground">
                      {formatDate(selectedTx.created_at, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  {selectedTx.campaign_id && (
                    <div className="flex justify-between items-center py-2">
                      <span className="text-muted-foreground font-semibold">Associated Order</span>
                      <NavLink
                        to={`/campaigns/${selectedTx.campaign_id}`}
                        onClick={() => setSelectedTx(null)}
                        className="text-primary font-bold hover:underline flex items-center gap-1"
                      >
                        Campaign #{selectedTx.campaign_id} <ExternalLink className="w-3 h-3" />
                      </NavLink>
                    </div>
                  )}
                </div>

                {/* Receipt Download Action */}
                <button
                  type="button"
                  onClick={() => {
                    alert(`Receipt downloaded for transaction reference: ${selectedTx.reference ?? `TX-${selectedTx.id}`}`)
                  }}
                  className="w-full h-12 rounded-xl border border-border/80 bg-muted/50 hover:bg-muted font-extrabold text-xs sm:text-sm text-foreground flex items-center justify-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4 text-primary" />
                  <span>Download PDF Receipt</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
