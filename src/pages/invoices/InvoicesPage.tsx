import { motion } from "framer-motion"
import { Download, FileText, Receipt, CheckCircle2, ShieldCheck } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const mockInvoices = [
  { id: "INV-2026-001", date: "2026-08-01", amount: 50000.00, status: "paid", description: "Wallet Top-Up via Paystack" },
  { id: "INV-2026-002", date: "2026-07-28", amount: 25000.00, status: "paid", description: "Wallet Top-Up via Flutterwave" },
  { id: "INV-2026-003", date: "2026-07-15", amount: 45000.00, status: "paid", description: "Wallet Top-Up via Paystack" },
]

export function InvoicesPage() {
  const totalBilled = mockInvoices.reduce((sum, inv) => sum + inv.amount, 0)

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Tax Invoices & Billing</span>
            <Receipt className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Download official tax invoices and transaction receipts for accounting
          </p>
        </div>

        <button
          type="button"
          className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-primary" /> Download All (ZIP)
        </button>
      </motion.div>

      {/* Top Tax Summary Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TOTAL BILLED (YTD)</span>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(totalBilled)}</p>
          <span className="text-[11px] font-semibold text-success">3 Invoices Paid</span>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TAX REGISTRATION</span>
          <p className="text-lg font-black text-foreground tracking-tight">TIN-NG-84920491</p>
          <span className="text-[11px] font-semibold text-muted-foreground">VAT Compliant</span>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">BILLING STATUS</span>
          <div className="flex items-center gap-1.5 pt-0.5">
            <ShieldCheck className="w-4 h-4 text-success" />
            <span className="text-sm font-extrabold text-foreground">Good Standing</span>
          </div>
          <span className="text-[11px] font-semibold text-success">Zero Outstanding Due</span>
        </div>
      </motion.div>

      {/* Invoices List Table */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">Invoice Ledger</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Official receipts for wallet deposits</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[650px]">
            <div className="grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-4 px-6 py-3 border-b border-border/60 text-[11px] font-black text-muted-foreground uppercase tracking-wider bg-muted/30">
              <span className="w-36">Invoice Number</span>
              <span>Description</span>
              <span className="w-28 text-right">Amount</span>
              <span className="w-24 text-center">Status</span>
              <span className="w-28 text-right">Action</span>
            </div>

            <div className="divide-y divide-border/60">
              {mockInvoices.map((inv) => (
                <div key={inv.id} className="grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors group">
                  <div className="w-36 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-xs sm:text-sm font-black font-mono text-foreground">{inv.id}</span>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-extrabold text-foreground">{inv.description}</p>
                    <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{formatDate(inv.date)}</p>
                  </div>
                  <p className="w-28 text-right text-xs sm:text-sm font-black text-foreground">{formatCurrency(inv.amount)}</p>
                  <div className="w-24 flex justify-center">
                    <Badge className="bg-success/10 text-success text-[10px] font-extrabold px-2.5 py-0.5 border-0 capitalize rounded-md flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {inv.status}
                    </Badge>
                  </div>
                  <div className="w-28 text-right">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
