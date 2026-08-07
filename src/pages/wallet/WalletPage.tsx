import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
  Plus, CheckCircle2, Wallet as WalletIcon, Landmark, FileText, BarChart3,
  AlertTriangle, Download, ChevronLeft, ChevronRight, ShieldAlert,
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import {
  useWallet, useFeeComponents, useWithdrawals, useRequestWithdrawal,
  useInvoices, useInvoice, usePayInvoice, useDownloadInvoicePdf,
  useFinancialStatement, cursorFromUrl,
} from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, formatDate, cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { FundWalletModal } from "@/components/common/FundWalletModal"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/common/EmptyState"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { WITHDRAWAL_STATUS_META, INVOICE_STATUS_META, type Invoice } from "@/types/wallet"

const inputClass =
  "w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function WalletPage() {
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const currency = organization?.currency_code
  const isInvoiceMode = organization?.billing_mode === "invoice"

  const { data: wallet, isLoading: isWalletLoading } = useWallet(organizationId)
  const { data: feeComponents } = useFeeComponents()

  const [isFundModalOpen, setIsFundModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(null), 3000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  const notify = (message: string) => setToastMessage(message)

  // ── Withdrawals ──────────────────────────────────────────────────────
  const [withdrawalCursorStack, setWithdrawalCursorStack] = useState<Array<string | undefined>>([undefined])
  const [withdrawalCursorIndex, setWithdrawalCursorIndex] = useState(0)
  const { data: withdrawalsPage, isLoading: isWithdrawalsLoading } = useWithdrawals(organizationId, {
    per_page: 10,
    cursor: withdrawalCursorStack[withdrawalCursorIndex],
  })
  const requestWithdrawal = useRequestWithdrawal(organizationId ?? "")

  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState(0)
  const [bankName, setBankName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [accountName, setAccountName] = useState("")
  const [withdrawError, setWithdrawError] = useState<string | null>(null)

  const openWithdrawDialog = () => {
    setWithdrawAmount(0)
    setBankName("")
    setAccountNumber("")
    setAccountName("")
    setWithdrawError(null)
    setIsWithdrawOpen(true)
  }

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault()
    setWithdrawError(null)
    try {
      await requestWithdrawal.mutateAsync({
        amount_cents: Math.round(withdrawAmount * 100),
        destination_details: { bank_name: bankName, account_number: accountNumber, account_name: accountName },
      })
      setIsWithdrawOpen(false)
      notify("Withdrawal request submitted")
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "WITHDRAWALS_DISABLED") {
        setWithdrawError("Withdrawals are currently disabled on this platform.")
      } else if (err instanceof ApiError && err.errorCode === "WITHDRAWAL_EXCEEDS_AVAILABLE_BALANCE") {
        setWithdrawError("That amount exceeds your available balance.")
      } else if (err instanceof ApiError && err.errorCode === "WALLET_FROZEN") {
        setWithdrawError("Your wallet is frozen — contact support.")
      } else if (err instanceof ApiError) {
        setWithdrawError(err.message)
      } else {
        setWithdrawError("Something went wrong. Please try again.")
      }
    }
  }

  const withdrawalGoNext = () => {
    const next = cursorFromUrl(withdrawalsPage?.links.next)
    if (!next) return
    setWithdrawalCursorStack((prev) => [...prev.slice(0, withdrawalCursorIndex + 1), next])
    setWithdrawalCursorIndex((i) => i + 1)
  }
  const withdrawalGoPrev = () => {
    if (withdrawalCursorIndex === 0) return
    setWithdrawalCursorIndex((i) => i - 1)
  }

  // ── Invoices ─────────────────────────────────────────────────────────
  const [invoiceCursorStack, setInvoiceCursorStack] = useState<Array<string | undefined>>([undefined])
  const [invoiceCursorIndex, setInvoiceCursorIndex] = useState(0)
  const { data: invoicesPage, isLoading: isInvoicesLoading } = useInvoices(
    isInvoiceMode ? organizationId : undefined,
    { per_page: 10, cursor: invoiceCursorStack[invoiceCursorIndex] },
  )
  const payInvoice = usePayInvoice(organizationId ?? "")
  const downloadInvoicePdf = useDownloadInvoicePdf(organizationId ?? "")
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null)
  const { data: selectedInvoice } = useInvoice(organizationId, selectedInvoiceId ?? undefined)
  const [invoiceActionError, setInvoiceActionError] = useState<string | null>(null)

  const invoiceGoNext = () => {
    const next = cursorFromUrl(invoicesPage?.links.next)
    if (!next) return
    setInvoiceCursorStack((prev) => [...prev.slice(0, invoiceCursorIndex + 1), next])
    setInvoiceCursorIndex((i) => i + 1)
  }
  const invoiceGoPrev = () => {
    if (invoiceCursorIndex === 0) return
    setInvoiceCursorIndex((i) => i - 1)
  }

  const handlePayInvoice = async (invoice: Invoice) => {
    setInvoiceActionError(null)
    try {
      await payInvoice.mutateAsync(invoice.uuid)
      notify(`Invoice ${invoice.uuid.slice(0, 8)} paid`)
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "INVOICE_ALREADY_PAID") {
        setInvoiceActionError("That invoice has already been paid.")
      } else if (err instanceof ApiError && err.errorCode === "INVOICE_VOID") {
        setInvoiceActionError("That invoice was voided and can't be paid.")
      } else {
        setInvoiceActionError(err instanceof ApiError ? err.message : "Couldn't pay that invoice.")
      }
    }
  }

  const handleDownloadPdf = async (invoice: Invoice) => {
    setInvoiceActionError(null)
    try {
      await downloadInvoicePdf.mutateAsync(invoice.uuid)
    } catch (err) {
      setInvoiceActionError(
        err instanceof ApiError && err.errorCode === "INVOICE_PDF_NOT_AVAILABLE"
          ? "This invoice's PDF isn't available yet."
          : "Couldn't download that PDF.",
      )
    }
  }

  // ── Financial Statement ─────────────────────────────────────────────
  const today = new Date()
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const [statementFrom, setStatementFrom] = useState(isoDate(thirtyDaysAgo))
  const [statementTo, setStatementTo] = useState(isoDate(today))
  const [appliedRange, setAppliedRange] = useState({ from: isoDate(thirtyDaysAgo), to: isoDate(today) })
  const [rangeError, setRangeError] = useState<string | null>(null)
  const { data: statement, isLoading: isStatementLoading } = useFinancialStatement(
    organizationId,
    appliedRange.from,
    appliedRange.to,
  )

  const handleGenerateStatement = () => {
    setRangeError(null)
    const from = new Date(statementFrom)
    const to = new Date(statementTo)
    if (to < from) {
      setRangeError("End date must be on or after the start date.")
      return
    }
    const days = (to.getTime() - from.getTime()) / 86_400_000
    if (days > 366) {
      setRangeError("Date range can't exceed 366 days.")
      return
    }
    setAppliedRange({ from: statementFrom, to: statementTo })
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
            <span>Wallet & Billing</span>
            <WalletIcon className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage your balance, top up funds, withdrawals{isInvoiceMode ? ", and invoices" : ""}
          </p>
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
          <span>Your wallet is frozen. Funding, withdrawals, and campaign spend are affected — contact support.</span>
        </motion.div>
      )}

      {/* Balance Cards */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: isInvoiceMode ? "Remaining Credit" : "Available Balance", value: wallet?.available_balance_cents, tone: "text-primary" },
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

      {/* Withdrawals */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <Landmark className="w-4 h-4 text-primary" /> Withdrawals
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Move available balance out to a bank account</p>
          </div>
          <button
            type="button"
            onClick={openWithdrawDialog}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-muted/70 text-foreground font-bold text-[11px] hover:bg-muted transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Request Withdrawal
          </button>
        </div>

        <div className="divide-y divide-border/60">
          {isWithdrawalsLoading ? (
            <div className="p-4 sm:p-6 space-y-3">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : !withdrawalsPage || withdrawalsPage.data.length === 0 ? (
            <EmptyState
              icon={<Landmark className="w-6 h-6" />}
              heading="No withdrawals yet"
              subtext="Requested withdrawals will appear here once submitted."
            />
          ) : (
            withdrawalsPage.data.map((w) => {
              const meta = WITHDRAWAL_STATUS_META[w.status]
              return (
                <div key={w.uuid} className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 sm:py-4">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-foreground">
                      {formatCurrency(centsToAmount(w.amount_cents), currency)}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {w.destination_details.bank_name ?? "Bank transfer"} • {formatDate(w.created_at)}
                    </p>
                    {w.status === "rejected" && w.rejected_reason && (
                      <p className="text-[11px] text-destructive font-semibold mt-0.5">{w.rejected_reason}</p>
                    )}
                  </div>
                  <Badge className={cn("text-[10px] font-black px-2.5 py-0.5 border-0 rounded-md shrink-0", meta.bg, meta.color)}>
                    {meta.label}
                  </Badge>
                </div>
              )
            })
          )}
        </div>

        {withdrawalsPage && (withdrawalCursorIndex > 0 || withdrawalsPage.links.next) && (
          <div className="flex items-center justify-between px-5 sm:px-6 py-3 border-t border-border/60">
            <button type="button" onClick={withdrawalGoPrev} disabled={withdrawalCursorIndex === 0} className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-foreground disabled:opacity-40">
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button type="button" onClick={withdrawalGoNext} disabled={!withdrawalsPage.links.next} className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-foreground disabled:opacity-40">
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </motion.div>

      {/* Invoices (invoice-mode organizations only) */}
      {isInvoiceMode && (
        <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden">
          <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-border/60">
            <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Invoices
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Your organization is billed via invoice</p>
          </div>

          {invoiceActionError && (
            <div className="flex items-start gap-2 mx-5 sm:mx-6 mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{invoiceActionError}</span>
            </div>
          )}

          <div className="divide-y divide-border/60">
            {isInvoicesLoading ? (
              <div className="p-4 sm:p-6 space-y-3">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ) : !invoicesPage || invoicesPage.data.length === 0 ? (
              <EmptyState icon={<FileText className="w-6 h-6" />} heading="No invoices yet" subtext="Issued invoices will appear here." />
            ) : (
              invoicesPage.data.map((invoice) => {
                const meta = INVOICE_STATUS_META[invoice.status]
                const canPay = invoice.status === "issued" || invoice.status === "overdue"
                return (
                  <div key={invoice.uuid} className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 sm:py-4">
                    <button type="button" onClick={() => setSelectedInvoiceId(invoice.uuid)} className="min-w-0 text-left hover:text-primary transition-colors">
                      <p className="text-xs sm:text-sm font-extrabold text-foreground">
                        {formatCurrency(centsToAmount(invoice.total_cents), invoice.currency_code)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Issued {formatDate(invoice.issued_at)} • Due {formatDate(invoice.due_at)}
                      </p>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={cn("text-[10px] font-black px-2.5 py-0.5 border-0 rounded-md", meta.bg, meta.color)}>
                        {meta.label}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(invoice)}
                        disabled={downloadInvoicePdf.isPending}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      {canPay && (
                        <button
                          type="button"
                          onClick={() => handlePayInvoice(invoice)}
                          disabled={payInvoice.isPending}
                          className="h-8 px-3 rounded-lg bg-primary/10 text-primary font-bold text-[11px] hover:bg-primary/20 transition-colors disabled:opacity-50"
                        >
                          Pay Now
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {invoicesPage && (invoiceCursorIndex > 0 || invoicesPage.links.next) && (
            <div className="flex items-center justify-between px-5 sm:px-6 py-3 border-t border-border/60">
              <button type="button" onClick={invoiceGoPrev} disabled={invoiceCursorIndex === 0} className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-foreground disabled:opacity-40">
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button type="button" onClick={invoiceGoNext} disabled={!invoicesPage.links.next} className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-foreground disabled:opacity-40">
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* Financial Statement */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" /> Financial Statement
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Totals and ledger activity for a date range (max 366 days)</p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="statement-from" className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">From</label>
            <input id="statement-from" type="date" value={statementFrom} onChange={(e) => setStatementFrom(e.target.value)} className={cn(inputClass, "w-auto")} />
          </div>
          <div>
            <label htmlFor="statement-to" className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">To</label>
            <input id="statement-to" type="date" value={statementTo} onChange={(e) => setStatementTo(e.target.value)} className={cn(inputClass, "w-auto")} />
          </div>
          <button
            type="button"
            onClick={handleGenerateStatement}
            className="h-11 px-4 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary/90 transition-colors"
          >
            Generate
          </button>
        </div>

        {rangeError && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{rangeError}</span>
          </div>
        )}

        {isStatementLoading ? (
          <Skeleton className="h-24 w-full rounded-2xl" />
        ) : statement ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: "Funded", value: statement.summary.total_funded_cents, tone: "text-success" },
                { label: "Spent", value: statement.summary.total_spent_cents, tone: "text-foreground" },
                { label: "Fees", value: statement.summary.total_fee_cents, tone: "text-warning" },
                { label: "Tax", value: statement.summary.total_tax_cents, tone: "text-warning" },
                { label: "Withdrawn", value: statement.summary.total_withdrawn_cents, tone: "text-destructive" },
                { label: "Refunded", value: statement.summary.total_refunded_cents, tone: "text-info" },
              ].map((s) => (
                <div key={s.label} className="bg-muted/40 rounded-xl p-3 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">{s.label}</span>
                  <span className={cn("text-xs sm:text-sm font-black", s.tone)}>{formatCurrency(centsToAmount(s.value), currency)}</span>
                </div>
              ))}
            </div>

            {statement.series.length > 0 && (
              <div className="border border-border/60 rounded-2xl overflow-hidden">
                <div className="max-h-72 overflow-y-auto divide-y divide-border/60">
                  {statement.series.slice(0, 200).map((entry) => (
                    <div key={entry.uuid} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-foreground capitalize">{entry.type.replace(/_/g, " ")}</p>
                        <p className="text-[10px] text-muted-foreground">{formatDate(entry.created_at)}</p>
                      </div>
                      <p className={cn("font-black shrink-0", entry.direction === "credit" ? "text-success" : "text-foreground")}>
                        {entry.direction === "credit" ? "+" : "-"}{formatCurrency(centsToAmount(entry.amount_cents), currency)}
                      </p>
                    </div>
                  ))}
                </div>
                {statement.series.length > 200 && (
                  <p className="text-[11px] text-muted-foreground text-center py-2 border-t border-border/60">
                    Showing first 200 of {statement.series.length} entries — narrow the date range to see more detail.
                  </p>
                )}
              </div>
            )}
          </>
        ) : null}
      </motion.div>

      {/* Fund Wallet Modal */}
      <FundWalletModal isOpen={isFundModalOpen} onClose={() => setIsFundModalOpen(false)} />

      {/* Request Withdrawal Dialog */}
      <Dialog open={isWithdrawOpen} onOpenChange={setIsWithdrawOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-2">
              <Landmark className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">Request Withdrawal</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              The requested amount is held from your available balance immediately; Finance reviews and pays it out
              separately.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRequestWithdrawal} className="space-y-3 mt-2">
            {withdrawError && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{withdrawError}</span>
              </div>
            )}
            <div>
              <label htmlFor="withdraw-amount" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">
                Amount (available: {formatCurrency(centsToAmount(wallet?.available_balance_cents ?? 0), currency)})
              </label>
              <input
                id="withdraw-amount"
                type="number"
                required
                min={0.01}
                step={0.01}
                value={withdrawAmount || ""}
                onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="withdraw-bank-name" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Bank Name</label>
              <input id="withdraw-bank-name" type="text" required value={bankName} onChange={(e) => setBankName(e.target.value)} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="withdraw-account-number" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Account Number</label>
                <input id="withdraw-account-number" type="text" required value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="withdraw-account-name" className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Account Name</label>
                <input id="withdraw-account-name" type="text" required value={accountName} onChange={(e) => setAccountName(e.target.value)} className={inputClass} />
              </div>
            </div>

            <DialogFooter className="mt-4 flex flex-row gap-2">
              <button type="button" onClick={() => setIsWithdrawOpen(false)} className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted">
                Cancel
              </button>
              <button
                type="submit"
                disabled={requestWithdrawal.isPending}
                className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60"
              >
                {requestWithdrawal.isPending ? "Submitting…" : "Submit Request"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Invoice Detail Drawer */}
      <Sheet open={!!selectedInvoiceId} onOpenChange={(open) => !open && setSelectedInvoiceId(null)}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-5 overflow-y-auto">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Invoice Details</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {selectedInvoice ? `Issued ${formatDate(selectedInvoice.issued_at)}` : "Loading…"}
            </SheetDescription>
          </SheetHeader>

          {selectedInvoice && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/40">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total</p>
                  <p className="text-xl font-black text-foreground">
                    {formatCurrency(centsToAmount(selectedInvoice.total_cents), selectedInvoice.currency_code)}
                  </p>
                </div>
                <Badge className={cn("text-[10px] font-black px-2.5 py-0.5 border-0 rounded-md", INVOICE_STATUS_META[selectedInvoice.status].bg, INVOICE_STATUS_META[selectedInvoice.status].color)}>
                  {INVOICE_STATUS_META[selectedInvoice.status].label}
                </Badge>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span className="text-muted-foreground font-semibold">Subtotal</span>
                  <span className="font-bold text-foreground">{formatCurrency(centsToAmount(selectedInvoice.subtotal_cents), selectedInvoice.currency_code)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span className="text-muted-foreground font-semibold">Fee</span>
                  <span className="font-bold text-foreground">{formatCurrency(centsToAmount(selectedInvoice.fee_cents), selectedInvoice.currency_code)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-border/40">
                  <span className="text-muted-foreground font-semibold">Due</span>
                  <span className="font-bold text-foreground">{formatDate(selectedInvoice.due_at)}</span>
                </div>
                {selectedInvoice.paid_at && (
                  <div className="flex justify-between py-1.5 border-b border-border/40">
                    <span className="text-muted-foreground font-semibold">Paid</span>
                    <span className="font-bold text-success flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {formatDate(selectedInvoice.paid_at)}
                    </span>
                  </div>
                )}
              </div>

              {selectedInvoice.line_items && selectedInvoice.line_items.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold text-foreground uppercase tracking-wider">Line Items</p>
                  {selectedInvoice.line_items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-muted/40 text-xs">
                      <span className="text-foreground font-semibold">{item.description} × {item.quantity}</span>
                      <span className="font-black text-foreground shrink-0">
                        {formatCurrency(centsToAmount(item.amount_cents), selectedInvoice.currency_code)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => handleDownloadPdf(selectedInvoice)}
                disabled={downloadInvoicePdf.isPending}
                className="w-full h-11 rounded-xl border border-border/80 bg-muted/50 hover:bg-muted font-extrabold text-xs text-foreground flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-primary" /> Download PDF
              </button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </motion.div>
  )
}
