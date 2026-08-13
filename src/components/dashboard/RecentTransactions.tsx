import { useMemo, useState } from "react"
import { NavLink } from "react-router-dom"
import { ArrowUpRight, ArrowDownLeft, ExternalLink, Receipt } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useWalletTransactions } from "@/hooks/api/useWallet"
import { centsToAmount, formatCurrency, timeAgo, cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import type { WalletTransaction } from "@/types/wallet"

function humanizeType(type: WalletTransaction["type"]) {
  return type
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ")
}

export function RecentTransactions() {
  const [filter, setFilter] = useState<"all" | "credit" | "debit">("all")
  const currency = useAuthStore((state) => state.user?.currency_code)
  const { data: transactions, isLoading } = useWalletTransactions({ per_page: 20 })

  const filteredTransactions = useMemo(() => {
    const list = transactions ?? []
    return list.filter((tx) => filter === "all" || tx.direction === filter).slice(0, 5)
  }, [transactions, filter])

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden space-y-0">
      {/* Header & Filter Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-border">
        <div>
          <h3 className="text-base font-bold text-foreground tracking-tight flex items-center gap-2">
            <span>Recent Transactions</span>
            <Receipt className="w-4 h-4 text-primary" />
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Wallet ledger activity</p>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-2">
          {/* Filter Chips */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg border border-border text-xs">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "px-2.5 py-1 font-semibold rounded-md transition-colors",
                filter === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("credit")}
              className={cn(
                "px-2.5 py-1 font-semibold rounded-md transition-colors",
                filter === "credit" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Credits
            </button>
            <button
              type="button"
              onClick={() => setFilter("debit")}
              className={cn(
                "px-2.5 py-1 font-semibold rounded-md transition-colors",
                filter === "debit" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Debits
            </button>
          </div>

          <NavLink
            to="/transactions"
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 whitespace-nowrap"
          >
            View all <ExternalLink className="w-3.5 h-3.5" />
          </NavLink>
        </div>
      </div>

      {/* Transactions List */}
      <div className="divide-y divide-border">
        {isLoading ? (
          <div className="p-5 space-y-3">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            No transactions found for filter "{filter}".
          </div>
        ) : (
          filteredTransactions.map((tx) => {
            const isCredit = tx.direction === "credit"
            const Icon = isCredit ? ArrowUpRight : ArrowDownLeft

            return (
              <div
                key={tx.id}
                className="flex items-center gap-3 sm:gap-4 px-5 py-3.5 hover:bg-muted/40 transition-colors group"
              >
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0",
                    isCredit
                      ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                      : "text-destructive bg-destructive/10 border-destructive/20",
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs sm:text-sm font-bold text-foreground truncate">{humanizeType(tx.type)}</p>
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-md uppercase tracking-wider hidden sm:inline-block">
                      {tx.balance_type}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-muted-foreground mt-0.5">{timeAgo(tx.created_at)}</p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className={cn("text-xs sm:text-sm font-bold tracking-tight", isCredit ? "text-emerald-600 dark:text-emerald-400" : "text-foreground")}>
                    {isCredit ? "+" : "-"}{formatCurrency(centsToAmount(tx.amount_cents), currency)}
                  </p>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block mt-0.5">
                    {isCredit ? "Credit" : "Debit"}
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
