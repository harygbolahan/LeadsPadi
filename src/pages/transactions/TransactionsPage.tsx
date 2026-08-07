import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  Receipt, ArrowUpRight, ArrowDownLeft, ChevronRight, ChevronLeft, BarChart3,
  AlertTriangle, RotateCcw,
} from "lucide-react"
import { NavLink } from "react-router-dom"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import { useWalletTransactionsList, useFinancialStatement, useRequestRefund, cursorFromUrl } from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, formatDate, cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/common/EmptyState"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet"
import { fundingIdFromEventReference, type WalletTransaction, type WalletTransactionType } from "@/types/wallet"

const TYPE_TABS: Array<{ id: WalletTransactionType | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "funding", label: "Funding" },
  { id: "spend", label: "Spend" },
  { id: "reservation", label: "Reservation" },
  { id: "release", label: "Release" },
  { id: "withdrawal", label: "Withdrawal" },
  { id: "refund", label: "Refund" },
  { id: "platform_fee", label: "Platform Fee" },
  { id: "tax", label: "Tax" },
  { id: "coupon_credit", label: "Coupon Credit" },
  { id: "manual_adjustment", label: "Adjustment" },
  { id: "correction", label: "Correction" },
]

function humanizeType(type: WalletTransactionType) {
  return type
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ")
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function TransactionsPage() {
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const currency = organization?.currency_code

  const [typeFilter, setTypeFilter] = useState<WalletTransactionType | "all">("all")
  const [cursorStack, setCursorStack] = useState<Array<string | undefined>>([undefined])
  const [cursorIndex, setCursorIndex] = useState(0)
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null)
  const [refundError, setRefundError] = useState<string | null>(null)
  const [refundAmount, setRefundAmount] = useState(0)
  const [isRefunding, setIsRefunding] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(null), 3000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  const handleFilterChange = (next: WalletTransactionType | "all") => {
    setTypeFilter(next)
    setCursorStack([undefined])
    setCursorIndex(0)
  }

  const { data: page, isLoading } = useWalletTransactionsList(organizationId, {
    per_page: 20,
    type: typeFilter === "all" ? undefined : typeFilter,
    cursor: cursorStack[cursorIndex],
  })

  const { today, thirtyDaysAgo } = useMemo(() => {
    const now = new Date()
    return { today: isoDate(now), thirtyDaysAgo: isoDate(new Date(now.getTime() - 30 * 86_400_000)) }
  }, [])
  const { data: statement } = useFinancialStatement(organizationId, thirtyDaysAgo, today)

  const requestRefund = useRequestRefund(organizationId ?? "")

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

  const openDetail = (tx: WalletTransaction) => {
    setSelectedTx(tx)
    setRefundError(null)
    setIsRefunding(false)
    setRefundAmount(centsToAmount(tx.amount_cents))
  }

  const fundingId = selectedTx ? fundingIdFromEventReference(selectedTx.event_reference) : null
  const canRefund = selectedTx?.type === "funding" && selectedTx.direction === "credit" && !!fundingId

  const handleRequestRefund = async () => {
    if (!fundingId) return
    setRefundError(null)
    try {
      await requestRefund.mutateAsync({ fundingId, amountCents: Math.round(refundAmount * 100) })
      setSelectedTx(null)
      setToastMessage("Refund requested")
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "REFUND_WINDOW_EXPIRED") {
        setRefundError("The refund window for this funding has passed.")
      } else if (err instanceof ApiError && err.errorCode === "REFUND_EXCEEDS_AVAILABLE_BALANCE") {
        setRefundError("That amount exceeds what's refundable on this funding or your available balance.")
      } else if (err instanceof ApiError && err.errorCode === "WALLET_FROZEN") {
        setRefundError("Your wallet is frozen — contact support.")
      } else if (err instanceof ApiError && err.errorCode === "FORBIDDEN") {
        setRefundError("That funding doesn't belong to your organization.")
      } else {
        setRefundError(err instanceof ApiError ? err.message : "Couldn't request that refund.")
      }
    }
  }

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
      {toastMessage && (
        <div className="fixed top-4 right-4 z-60 bg-foreground text-background px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg">
          {toastMessage}
        </div>
      )}

      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Transaction Ledger</span>
            <Receipt className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Full wallet ledger history — deposits, campaign spend, fees, withdrawals, and refunds
          </p>
        </div>

        <NavLink
          to="/wallet"
          className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-all self-start sm:self-auto"
        >
          <BarChart3 className="w-4 h-4 text-primary" /> Financial Statement
        </NavLink>
      </motion.div>

      {/* Trailing 30-Day Summary */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-3.5 sm:p-5 shadow-xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Funded (30d)
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-success/10 text-success flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-2xl font-black text-foreground tracking-tight">
            {formatCurrency(centsToAmount(statement?.summary.total_funded_cents ?? 0), currency)}
          </p>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-3.5 sm:p-5 shadow-xs flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Spent (30d)
            </span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-2xl font-black text-foreground tracking-tight">
            {formatCurrency(centsToAmount(statement?.summary.total_spent_cents ?? 0), currency)}
          </p>
        </div>
      </motion.div>

      {/* Main Ledger */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden">
        {/* Type Filter Chips */}
        <div className="flex items-center gap-1 bg-muted/60 p-1.5 rounded-xl border border-border/40 text-xs mx-4 sm:mx-6 mt-4 sm:mt-5 overflow-x-auto">
          {TYPE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleFilterChange(tab.id)}
              className={cn(
                "px-2.5 py-1.5 font-extrabold rounded-lg transition-all whitespace-nowrap shrink-0",
                typeFilter === tab.id ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="divide-y divide-border/60 mt-4 sm:mt-5">
          {isLoading ? (
            <div className="p-4 sm:p-6 space-y-3">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ) : !page || page.data.length === 0 ? (
            <EmptyState
              icon={<Receipt className="w-6 h-6" />}
              heading="No transactions found"
              subtext={typeFilter === "all" ? "Your wallet ledger is empty so far." : `No "${humanizeType(typeFilter as WalletTransactionType)}" transactions found.`}
            />
          ) : (
            page.data.map((tx) => {
              const isCredit = tx.direction === "credit"
              const Icon = isCredit ? ArrowUpRight : ArrowDownLeft
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => openDetail(tx)}
                  className="w-full flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 hover:bg-muted/30 transition-colors group text-left"
                >
                  <div
                    className={cn(
                      "w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform",
                      isCredit ? "text-success bg-success/10 border-success/20" : "text-destructive bg-destructive/10 border-destructive/20",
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
                    <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground mt-0.5">{formatDate(tx.created_at)}</p>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <p className={cn("text-xs sm:text-sm font-black tracking-tight", isCredit ? "text-success" : "text-foreground")}>
                        {isCredit ? "+" : "-"}{formatCurrency(centsToAmount(tx.amount_cents), currency)}
                      </p>
                      <span className="text-[10px] font-bold text-muted-foreground block">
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
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-t border-border/60 mt-2">
            <button type="button" onClick={goPrev} disabled={cursorIndex === 0} className="flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button type="button" onClick={goNext} disabled={!page.links.next} className="flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground disabled:opacity-40">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </motion.div>

      {/* Transaction Detail Drawer */}
      <Sheet open={!!selectedTx} onOpenChange={(open) => !open && setSelectedTx(null)}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6 overflow-y-auto">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Transaction Details</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {selectedTx && humanizeType(selectedTx.type)}
            </SheetDescription>
          </SheetHeader>

          {selectedTx && (
            <div className="space-y-6">
              {/* Hero Amount Banner */}
              <div className="text-center p-6 rounded-3xl bg-muted/30 border border-border/60 space-y-2">
                <Badge
                  className={cn(
                    "text-[10px] font-extrabold px-3 py-1 border-0 uppercase rounded-full",
                    selectedTx.direction === "credit" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
                  )}
                >
                  {selectedTx.direction}
                </Badge>
                <p className={cn("text-3xl sm:text-4xl font-black tracking-tight", selectedTx.direction === "credit" ? "text-success" : "text-foreground")}>
                  {selectedTx.direction === "credit" ? "+" : "-"}{formatCurrency(centsToAmount(selectedTx.amount_cents), currency)}
                </p>
              </div>

              <div className="space-y-3 bg-card border border-border/70 rounded-2xl p-4 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-border/40">
                  <span className="text-muted-foreground font-semibold">Balance Type</span>
                  <span className="font-extrabold text-foreground capitalize">{selectedTx.balance_type}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/40">
                  <span className="text-muted-foreground font-semibold">Balance After</span>
                  <span className="font-extrabold text-foreground">{formatCurrency(centsToAmount(selectedTx.balance_after), currency)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/40">
                  <span className="text-muted-foreground font-semibold">Date & Time</span>
                  <span className="font-semibold text-foreground">
                    {formatDate(selectedTx.created_at, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                {selectedTx.campaign_id && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground font-semibold">Campaign</span>
                    <NavLink
                      to={`/campaigns/${selectedTx.campaign_id}`}
                      onClick={() => setSelectedTx(null)}
                      className="text-primary font-bold hover:underline"
                    >
                      View Campaign
                    </NavLink>
                  </div>
                )}
              </div>

              {canRefund && (
                <div className="space-y-3 border-t border-border/50 pt-4">
                  {!isRefunding ? (
                    <button
                      type="button"
                      onClick={() => setIsRefunding(true)}
                      className="w-full h-11 rounded-xl border border-border/80 bg-muted/50 hover:bg-muted font-extrabold text-xs text-foreground flex items-center justify-center gap-2 transition-all"
                    >
                      <RotateCcw className="w-4 h-4 text-primary" /> Request Refund
                    </button>
                  ) : (
                    <>
                      {refundError && (
                        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{refundError}</span>
                        </div>
                      )}
                      <div>
                        <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Refund Amount</label>
                        <input
                          type="number"
                          min={0.01}
                          step={0.01}
                          max={centsToAmount(selectedTx.amount_cents)}
                          value={refundAmount || ""}
                          onChange={(e) => setRefundAmount(Number(e.target.value))}
                          className="w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"
                        />
                      </div>
                      <SheetFooter className="p-0 flex flex-row gap-2">
                        <button type="button" onClick={() => setIsRefunding(false)} className="flex-1 h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted">
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleRequestRefund}
                          disabled={requestRefund.isPending || refundAmount <= 0}
                          className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
                        >
                          {requestRefund.isPending ? "Requesting…" : "Confirm Refund Request"}
                        </button>
                      </SheetFooter>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </motion.div>
  )
}
