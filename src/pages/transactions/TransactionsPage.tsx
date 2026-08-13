import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import { Receipt, ArrowUpRight, ArrowDownLeft, ChevronRight, ChevronLeft } from "lucide-react"
import { NavLink } from "react-router-dom"
import { useAuthStore } from "@/stores/authStore"
import { useWalletTransactionsList, useFinancialStatement, cursorFromUrl } from "@/hooks/api/useWallet"
import { centsToAmount, formatCurrency, formatDate, cn } from "@/lib/utils"
import { transactionTypeLabel } from "@/lib/transactionLabels"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/common/EmptyState"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import type { WalletTransaction } from "@/types/wallet"

type SpendFilter = "all" | "spend"

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function TransactionsPage() {
  const currency = useAuthStore((state) => state.user?.currency_code)

  const [typeFilter, setTypeFilter] = useState<SpendFilter>("all")
  const [cursorStack, setCursorStack] = useState<Array<string | undefined>>([undefined])
  const [cursorIndex, setCursorIndex] = useState(0)
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null)

  const handleFilterChange = (next: SpendFilter) => {
    setTypeFilter(next)
    setCursorStack([undefined])
    setCursorIndex(0)
  }

  const { data: page, isLoading } = useWalletTransactionsList({
    per_page: 20,
    type: typeFilter === "spend" ? "spend" : undefined,
    cursor: cursorStack[cursorIndex],
  })

  const { today, thirtyDaysAgo } = useMemo(() => {
    const now = new Date()
    return { today: isoDate(now), thirtyDaysAgo: isoDate(new Date(now.getTime() - 30 * 86_400_000)) }
  }, [])
  const { data: statement } = useFinancialStatement(thirtyDaysAgo, today)

  const goNext = () => {
    const next = cursorFromUrl(page?.links.next)
    if (!next) return
    setCursorStack((prev) => [...prev.slice(0, cursorIndex + 1), next])
    setCursorIndex((i) => i + 1)
  }
  const goPrev = () => {
    if (cursorIndex === 0) return
    setCursorIndex((i) => i - 1)
  }

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
      {/* Page Header */}
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <span>Spend & Ledger History</span>
          <Receipt className="w-6 h-6 text-primary" />
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">Your wallet funding and campaign spend activity.</p>
      </motion.div>

      {/* Trailing 30-Day Summary */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Funded (30d)
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-black text-foreground tracking-tight">
            {formatCurrency(centsToAmount(statement?.summary.total_funded_cents ?? 0), currency)}
          </p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Spent (30d)
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-black text-foreground tracking-tight">
            {formatCurrency(centsToAmount(statement?.summary.total_spent_cents ?? 0), currency)}
          </p>
        </div>
      </motion.div>

      {/* Main Ledger */}
      <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden space-y-0">
        {/* Filter toggle */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg border border-border text-xs mx-4 sm:mx-6 mt-4 sm:mt-5 w-fit">
          {(["all", "spend"] as SpendFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleFilterChange(tab)}
              className={cn(
                "px-3 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap",
                typeFilter === tab ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab === "all" ? "All Activity" : "Spend Only"}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="divide-y divide-border mt-4 sm:mt-5">
          {isLoading ? (
            <div className="p-4 sm:p-6 space-y-3">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ) : !page || page.data.length === 0 ? (
            <EmptyState
              icon={<Receipt className="w-6 h-6 text-muted-foreground" />}
              heading="No transactions found"
              subtext={typeFilter === "all" ? "Your wallet history is empty so far." : "No spend transactions found."}
            />
          ) : (
            page.data.map((tx) => {
              const isCredit = tx.direction === "credit"
              const Icon = isCredit ? ArrowUpRight : ArrowDownLeft
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setSelectedTx(tx)}
                  className="w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 hover:bg-muted/40 transition-colors group text-left"
                >
                  <div
                    className={cn(
                      "w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors",
                      isCredit ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-foreground bg-muted border-border",
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-foreground truncate">{transactionTypeLabel(tx.type)}</p>
                    <p className="text-[11px] font-medium text-muted-foreground mt-0.5">{formatDate(tx.created_at)}</p>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <p className={cn("text-xs sm:text-sm font-bold tracking-tight", isCredit ? "text-emerald-600 dark:text-emerald-400" : "text-foreground")}>
                        {isCredit ? "+" : "-"}{formatCurrency(centsToAmount(tx.amount_cents), currency)}
                      </p>
                      <span className="text-[10px] font-medium text-muted-foreground block">
                        Bal: {formatCurrency(centsToAmount(tx.balance_after), currency)}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Pagination */}
        {page && (cursorIndex > 0 || page.links.next) && (
          <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-t border-border bg-muted/20">
            <button
              type="button"
              onClick={goPrev}
              disabled={cursorIndex === 0}
              className="flex items-center gap-1 h-8 px-3 rounded-lg bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!page.links.next}
              className="flex items-center gap-1 h-8 px-3 rounded-lg bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </motion.div>

      {/* Transaction Detail Drawer */}
      <Sheet open={!!selectedTx} onOpenChange={(open) => !open && setSelectedTx(null)}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6 overflow-y-auto bg-card border-l border-border">
          <SheetHeader className="p-0 border-b border-border pb-4">
            <SheetTitle className="text-base font-bold text-foreground">Transaction Details</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {selectedTx && transactionTypeLabel(selectedTx.type)}
            </SheetDescription>
          </SheetHeader>

          {selectedTx && (
            <div className="space-y-6">
              {/* Amount Banner */}
              <div className="text-center p-6 rounded-2xl bg-muted/40 border border-border space-y-2">
                <Badge
                  className={cn(
                    "text-[10px] font-semibold px-2.5 py-0.5 border-0 uppercase rounded-md",
                    selectedTx.direction === "credit" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-destructive/10 text-destructive",
                  )}
                >
                  {selectedTx.direction}
                </Badge>
                <p className={cn("text-3xl sm:text-4xl font-extrabold tracking-tight", selectedTx.direction === "credit" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground")}>
                  {selectedTx.direction === "credit" ? "+" : "-"}{formatCurrency(centsToAmount(selectedTx.amount_cents), currency)}
                </p>
              </div>

              <div className="space-y-3 bg-card border border-border rounded-2xl p-4 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-muted-foreground font-medium">Balance Type</span>
                  <span className="font-bold text-foreground capitalize">{selectedTx.balance_type}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-muted-foreground font-medium">Balance After</span>
                  <span className="font-bold text-foreground">{formatCurrency(centsToAmount(selectedTx.balance_after), currency)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-muted-foreground font-medium">Date & Time</span>
                  <span className="font-semibold text-foreground">
                    {formatDate(selectedTx.created_at, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                {selectedTx.campaign_id && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground font-medium">Campaign</span>
                    <NavLink
                      to={`/campaigns/${selectedTx.campaign_id}`}
                      onClick={() => setSelectedTx(null)}
                      className="text-primary font-semibold hover:underline"
                    >
                      View Campaign
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </motion.div>
  )
}
