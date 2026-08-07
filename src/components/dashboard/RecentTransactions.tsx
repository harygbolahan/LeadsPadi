import { useMemo, useState } from "react"
import { NavLink } from "react-router-dom"
import { ArrowUpRight, ArrowDownLeft, ExternalLink, Receipt } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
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
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const { data: transactions, isLoading } = useWalletTransactions(organizationId, { per_page: 20 })

  const filteredTransactions = useMemo(() => {
    const list = transactions ?? []
    return list.filter((tx) => filter === "all" || tx.direction === filter).slice(0, 5)
  }, [transactions, filter])

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
      {/* Header & Filter Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5 border-b border-border/60">
        <div>
          <h3 className="text-sm sm:text-base font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Recent Transactions</span>
            <Receipt className="w-4 h-4 text-primary" />
          </h3>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Wallet ledger activity</p>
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
              onClick={() => setFilter("credit")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "credit" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Credits
            </button>
            <button
              type="button"
              onClick={() => setFilter("debit")}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                filter === "debit" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Debits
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
        {isLoading ? (
          <div className="p-4 sm:p-6 space-y-3">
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
                className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 hover:bg-muted/30 transition-colors group"
              >
                <div
                  className={cn(
                    "w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl border flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform",
                    isCredit
                      ? "text-success bg-success/10 border-success/20"
                      : "text-destructive bg-destructive/10 border-destructive/20",
                  )}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs sm:text-sm font-extrabold text-foreground truncate">{humanizeType(tx.type)}</p>
                    <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground bg-muted/80 px-1.5 sm:px-2 py-0.5 rounded-md uppercase tracking-wider hidden sm:inline-block">
                      {tx.balance_type}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground mt-0.5">{timeAgo(tx.created_at)}</p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className={cn("text-xs sm:text-sm font-black tracking-tight", isCredit ? "text-success" : "text-foreground")}>
                    {isCredit ? "+" : "-"}{formatCurrency(centsToAmount(tx.amount_cents), organization?.currency_code)}
                  </p>
                  <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mt-0.5">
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
