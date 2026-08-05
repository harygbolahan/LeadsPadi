import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Wallet, ShieldCheck, ArrowRight, Check } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

const PRESETS = [5000, 10000, 25000, 50000, 100000]

interface FundWalletModalProps {
  isOpen: boolean
  onClose: () => void
}

export function FundWalletModal({ isOpen, onClose }: FundWalletModalProps) {
  const [amount, setAmount] = useState<number>(10000)
  const [method, setMethod] = useState<"paystack" | "flutterwave">("paystack")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleFund = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || amount < 1000) return
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1500))
    setLoading(false)
    setSuccess(true)
    setTimeout(() => {
      setSuccess(false)
      onClose()
    }, 2000)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative w-full max-w-lg bg-card rounded-3xl border border-border shadow-2xl overflow-hidden z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border bg-brand-surface/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shadow-md shadow-primary/20">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Fund Wallet</h3>
                  <p className="text-xs text-muted-foreground">Add funds securely to your CampaignHQ balance</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            {!success ? (
              <form onSubmit={handleFund} className="p-6 space-y-5">
                {/* Amount input */}
                <div>
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-2">
                    Enter Amount (₦)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-primary">₦</span>
                    <input
                      type="number"
                      min={1000}
                      value={amount || ""}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      placeholder="10,000"
                      className="w-full h-12 pl-10 pr-4 text-lg font-extrabold bg-muted/50 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary focus:bg-background transition-all"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1.5">Minimum deposit: ₦1,000.00</p>
                </div>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAmount(p)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                        amount === p
                          ? "bg-primary text-white border-primary shadow-sm"
                          : "bg-muted/50 border-border text-muted-foreground hover:border-primary hover:text-primary"
                      }`}
                    >
                      {formatCurrency(p)}
                    </button>
                  ))}
                </div>

                {/* Payment Gateway Option */}
                <div>
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-2">
                    Select Payment Gateway
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setMethod("paystack")}
                      className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
                        method === "paystack"
                          ? "border-primary bg-brand-surface text-primary"
                          : "border-border text-foreground hover:border-primary/40"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold">Paystack</p>
                        <p className="text-[10px] text-muted-foreground">Card, Bank Transfer, USSD</p>
                      </div>
                      {method === "paystack" && <Check className="w-4 h-4 text-primary" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setMethod("flutterwave")}
                      className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
                        method === "flutterwave"
                          ? "border-primary bg-brand-surface text-primary"
                          : "border-border text-foreground hover:border-primary/40"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold">Flutterwave</p>
                        <p className="text-[10px] text-muted-foreground">Cards, Mobile Money</p>
                      </div>
                      {method === "flutterwave" && <Check className="w-4 h-4 text-primary" />}
                    </button>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading || !amount || amount < 1000}
                  className="w-full h-12 rounded-2xl bg-primary text-white font-extrabold text-sm shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Proceed to Pay {formatCurrency(amount || 0)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-success" />
                  <span>256-Bit SSL Encrypted Payment</span>
                </div>
              </form>
            ) : (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-success/10 text-success mx-auto flex items-center justify-center">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Wallet Top-Up Successful!</h3>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(amount)} has been added to your available balance.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
