import { useState } from "react"
import { NavLink } from "react-router-dom"
import { ArrowUpRight, ArrowDownLeft, RotateCcw, ExternalLink, Receipt, Lock, Unlock } from "lucide-react"
import { mockTransactions } from "@/lib/mockData"
import { formatCurrency, timeAgo } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { TransactionType } from "@/types"

const TX_CONFIG: Record<TransactionType, { icon: typeof ArrowUpRight; color: string; label: string }> = {
  deposit: { icon: ArrowUpRight, color: "text-success bg-success/10 border-success/20", label: "Deposit" },
  debit: { icon: ArrowDownLeft, color: "text-destructive bg-destructive/10 border-destructive/20", label: "Debit" },
  refund: { icon: RotateCcw, color: "text-info bg-info/10 border-info/20", label: "Refund" },
  escrow_lock: { icon: Lock, color: "text-warning bg-warning/10 border-warning/20", label: "Escrow Lock" },
  escrow_release: { icon: Unlock, color: "text-success bg-success/10 border-success/20", label: "Escrow Release" },
}

export function RecentTransactions() {
  const [filter, setFilter] = useState<"all" | "deposit" | "debit" | "escrow">("all")

  const filteredTransactions = mockTransactions.filter((tx) => {
    if (filter === "deposit") return tx.type === "deposit" || tx.type === "refund"
    if (filter === "debit") return tx.type === "debit"
    if (filter === "escrow") return tx.type === "escrow_lock" || tx.type === "escrow_release"
    return true
  }).slice(0, 5)

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
      {/* Header & Filter Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5 border-b border-border/60">
        <div>
          <h3 className="text-sm sm:text-base font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Recent Transactions</span>
            <Receipt className="w-4 h-4 text-primary" />
          </h3>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Wallet deposits, debits, and escrow settlements</p>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-2">
          {/* Filter Chips */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/40 text-[11px] sm:text-xs">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "all" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("deposit")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "deposit" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Deposits
            </button>
            <button
              type="button"
              onClick={() => setFilter("escrow")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "escrow" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Escrow
            </button>
          </div>

          <NavLink
            to="/transactions"
            className="text-[11px] sm:text-xs font-bold text-primary hover:underline flex items-center gap-1 whitespace-nowrap"
          >
            View all <ExternalLink className="w-3.5 h-3.5" />
          </NavLink>
        </div>
      </div>

      {/* Transactions List */}
      <div className="divide-y divide-border/60">
        {filteredTransactions.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            No transactions found for filter "{filter}".
          </div>
        ) : (
          filteredTransactions.map((tx) => {
            const config = TX_CONFIG[tx.type] || TX_CONFIG.debit
            const Icon = config.icon
            const isPositive = tx.type === "deposit" || tx.type === "refund" || tx.type === "escrow_release"

            return (
              <div
                key={tx.id}
                className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 hover:bg-muted/30 transition-colors group"
              >
                <div
                  className={cn(
                    "w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl border flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform",
                    config.color,
                  )}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs sm:text-sm font-extrabold text-foreground truncate">{tx.description}</p>
                    <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground bg-muted/80 px-1.5 sm:px-2 py-0.5 rounded-md uppercase tracking-wider hidden sm:inline-block">
                      {tx.reference ? tx.reference.substring(0, 10) : `#${tx.id}`}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground mt-0.5">{timeAgo(tx.created_at)}</p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className={cn("text-xs sm:text-sm font-black tracking-tight", isPositive ? "text-success" : "text-foreground")}>
                    {isPositive ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}
                  </p>
                  <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mt-0.5">
                    {config.label}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
