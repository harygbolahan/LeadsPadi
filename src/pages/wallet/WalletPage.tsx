import { useState } from "react"
import { motion } from "framer-motion"
import { Plus, CheckCircle2, ShieldCheck, Wallet as WalletIcon, CreditCard, Copy, Check } from "lucide-react"
import { mockWallet, mockTransactions } from "@/lib/mockData"
import { formatCurrency, formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const PRESET_DEPOSITS = [5000, 10000, 25000, 50000, 100000]
const GATEWAYS = [
  { id: "paystack", name: "Paystack", badge: "Instant" },
  { id: "flutterwave", name: "Flutterwave", badge: "Instant" },
]

export function WalletPage() {
  const [depositAmount, setDepositAmount] = useState<number>(10000)
  const [selectedGateway, setSelectedGateway] = useState("paystack")
  const [isDepositing, setIsDepositing] = useState(false)
  const [depositSuccess, setDepositSuccess] = useState(false)
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (depositAmount <= 0) return
    setIsDepositing(true)
    await new Promise((r) => setTimeout(r, 1200))
    setIsDepositing(false)
    setDepositSuccess(true)
    setTimeout(() => setDepositSuccess(false), 3500)
  }

  const copyRef = (txId: number, refText: string) => {
    navigator.clipboard.writeText(refText)
    setCopiedId(txId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const depositTransactions = mockTransactions.filter((tx) => tx.type === "deposit")

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Header & Balance Overview Bar */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Wallet & Funds</span>
            <WalletIcon className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage your account balance, top up funds, and view deposit receipts
          </p>
        </div>

        {/* Current Available Balance Widget */}
        <div className="bg-card border border-border/80 rounded-2xl p-4 shadow-xs flex items-center gap-4 self-start sm:self-auto min-w-[240px]">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
            <WalletIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Available Balance
            </span>
            <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              {formatCurrency(mockWallet.available_balance)}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Instant Deposit Form Card (5 Cols) */}
        <motion.div variants={staggerItem} className="lg:col-span-5 bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-border/60">
            <div>
              <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                <span>Instant Wallet Top-Up</span>
                <ShieldCheck className="w-4 h-4 text-success" />
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Secure payment gateway</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-success/10 text-success text-[10px] font-black uppercase tracking-wider">
              Zero Fee
            </span>
          </div>

          {depositSuccess ? (
            <div className="bg-success/10 border border-success/30 rounded-2xl p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-success text-white flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-foreground">Deposit Successful!</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  <strong className="text-foreground">{formatCurrency(depositAmount)}</strong> has been credited via {selectedGateway === "paystack" ? "Paystack" : "Flutterwave"}.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDepositSubmit} className="space-y-4">
              {/* Payment Gateway Picker */}
              <div>
                <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">1. Select Gateway</label>
                <div className="grid grid-cols-2 gap-2">
                  {GATEWAYS.map((gw) => (
                    <button
                      key={gw.id}
                      type="button"
                      onClick={() => setSelectedGateway(gw.id)}
                      className={cn(
                        "flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-extrabold transition-all text-left",
                        selectedGateway === gw.id
                          ? "border-primary bg-brand-surface text-primary shadow-xs ring-1 ring-primary/30"
                          : "border-border/70 bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground",
                      )}
                    >
                      <span>{gw.name}</span>
                      <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded uppercase font-extrabold">{gw.badge}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount Field */}
              <div>
                <label className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">2. Deposit Amount (₦)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-extrabold text-sm">₦</span>
                  <input
                    type="number"
                    min={500}
                    step={500}
                    value={depositAmount || ""}
                    onChange={(e) => setDepositAmount(Number(e.target.value))}
                    placeholder="Enter deposit amount..."
                    className="w-full h-12 pl-9 pr-4 text-sm sm:text-base bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-black transition-all"
                  />
                </div>
              </div>

              {/* Quick Amount Presets Grid */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground">Quick deposit presets:</span>
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
                  {PRESET_DEPOSITS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDepositAmount(preset)}
                      className={cn(
                        "h-9 text-xs font-extrabold rounded-xl border transition-all truncate px-1",
                        depositAmount === preset
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "bg-muted/50 border-border/70 text-muted-foreground hover:border-primary hover:text-primary",
                      )}
                    >
                      {preset >= 1000 ? `₦${preset / 1000}K` : `₦${preset}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pay Button */}
              <button
                type="submit"
                disabled={isDepositing || !depositAmount}
                className="w-full h-12 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-50 transition-all active:scale-[0.99] cursor-pointer"
              >
                {isDepositing ? (
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Connecting to {selectedGateway === "paystack" ? "Paystack" : "Flutterwave"}...</span>
                  </div>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Proceed to Pay {formatCurrency(depositAmount)}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>

        {/* Deposit History Card (7 Cols) */}
        <motion.div variants={staggerItem} className="lg:col-span-7 bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-border/60">
            <div>
              <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
                <span>Deposit Receipts</span>
                <CreditCard className="w-4 h-4 text-primary" />
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Top-up history & transaction references</p>
            </div>
            <span className="text-[11px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
              {depositTransactions.length} Top-Ups
            </span>
          </div>

          {/* Mobile Card List View (block md:hidden) */}
          <div className="block md:hidden divide-y divide-border/60">
            {depositTransactions.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">
                No deposit history recorded yet.
              </div>
            ) : (
              depositTransactions.map((tx) => (
                <div key={tx.id} className="p-4 space-y-2 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold text-foreground truncate">{tx.description}</p>
                    <p className="text-xs font-black text-success">+{formatCurrency(tx.amount)}</p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{formatDate(tx.created_at)}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded font-bold uppercase">
                        {tx.reference ?? `TX-${tx.id}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyRef(tx.id, tx.reference ?? `TX-${tx.id}`)}
                        className="text-muted-foreground hover:text-primary p-0.5"
                        title="Copy Reference"
                      >
                        {copiedId === tx.id ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View (hidden md:block) */}
          <div className="hidden md:block overflow-x-auto">
            <div className="min-w-[550px]">
              <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 px-6 py-3 border-b border-border/60 text-[11px] font-black text-muted-foreground uppercase tracking-wider bg-muted/30">
                <span>Gateway & Description</span>
                <span className="w-28 text-right">Amount</span>
                <span className="w-24 text-center">Status</span>
                <span className="w-40 text-right">Reference</span>
              </div>

              <div className="divide-y divide-border/60">
                {depositTransactions.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    No deposit history recorded yet.
                  </div>
                ) : (
                  depositTransactions.map((tx) => (
                    <div key={tx.id} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors">
                      <div>
                        <p className="text-xs sm:text-sm font-extrabold text-foreground">{tx.description}</p>
                        <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">{formatDate(tx.created_at)}</p>
                      </div>
                      <p className="w-28 text-right text-xs sm:text-sm font-black text-success">
                        +{formatCurrency(tx.amount)}
                      </p>
                      <div className="w-24 flex justify-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/10 text-success text-[10px] font-black">
                          <CheckCircle2 className="w-3 h-3" /> Paid
                        </span>
                      </div>
                      <div className="w-40 text-right flex items-center justify-end gap-1.5">
                        <span className="text-xs font-mono font-semibold text-muted-foreground truncate max-w-[120px]">
                          {tx.reference ?? `TX-${tx.id}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyRef(tx.id, tx.reference ?? `TX-${tx.id}`)}
                          className="text-muted-foreground hover:text-primary p-0.5 transition-colors"
                          title="Copy Reference"
                        >
                          {copiedId === tx.id ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
