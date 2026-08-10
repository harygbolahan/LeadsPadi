import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Wallet, ShieldCheck, ArrowRight, Check, AlertTriangle, ExternalLink, Landmark, Copy, Building2 } from "lucide-react"
import {
  useWallet,
  usePaymentProviders,
  useFundWallet,
  useSubmitBankTransferProof,
  useValidateCoupon,
  useDedicatedAccount,
} from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { centsToAmount, formatCurrency, cn } from "@/lib/utils"

const DEDICATED_ACCOUNT_PROVIDER_CODE = "pocketfi"

const PRESETS = [5000, 10000, 25000, 50000, 100000]

const FUND_ERROR_MESSAGES: Record<string, string> = {
  EMAIL_VERIFICATION_REQUIRED: "Verify your email before funding your wallet.",
  NOT_FOUND: "That payment provider isn't available right now.",
  COUPON_INVALID: "That coupon code isn't valid.",
  COUPON_EXPIRED: "That coupon has expired.",
  COUPON_MIN_FUNDING_NOT_MET: "This amount is below the coupon's minimum funding requirement.",
  COUPON_REDEMPTION_LIMIT_REACHED: "That coupon has reached its redemption limit.",
  COUPON_ALREADY_REDEEMED_BY_USER: "You've already redeemed that coupon.",
  DUPLICATE_IDEMPOTENCY_KEY: "That request was already submitted with different details. Please try again.",
  VALIDATION_FAILED: "Please check the amount and try again.",
  MISSING_PROFILE_FIELD: "Add a phone number to your profile before creating a dedicated funding account.",
  DEDICATED_ACCOUNT_UNAVAILABLE: "Dedicated account funding is temporarily unavailable. Please try again shortly.",
}

interface FundWalletModalProps {
  isOpen: boolean
  onClose: () => void
}

type Step = "form" | "bank-transfer-proof" | "success"

export function FundWalletModal({ isOpen, onClose }: FundWalletModalProps) {
  const { data: wallet } = useWallet()
  const { data: providers, isLoading: providersLoading } = usePaymentProviders()

  const fundWallet = useFundWallet()
  const submitProof = useSubmitBankTransferProof()

  const [step, setStep] = useState<Step>("form")
  const [amount, setAmount] = useState<number>(10000)
  const [providerCode, setProviderCode] = useState<string>("")
  const [couponCode, setCouponCode] = useState("")
  const [debouncedCoupon, setDebouncedCoupon] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [fundingId, setFundingId] = useState<string | null>(null)
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null)
  const [transferReference, setTransferReference] = useState("")
  const [successMessage, setSuccessMessage] = useState("")

  const [copied, setCopied] = useState(false)

  const amountCents = Math.round((amount || 0) * 100)
  // Defaults to the first loaded provider until the user picks one explicitly —
  // derived at render time instead of synced via effect.
  const effectiveProviderCode = providerCode || providers?.[0]?.code || ""
  const selectedProvider = providers?.find((p) => p.code === effectiveProviderCode) ?? null
  const isDedicatedAccount = effectiveProviderCode === DEDICATED_ACCOUNT_PROVIDER_CODE

  const dedicatedAccount = useDedicatedAccount(
    DEDICATED_ACCOUNT_PROVIDER_CODE,
    isOpen && step === "form" && isDedicatedAccount,
  )

  const handleCopyAccountNumber = () => {
    if (!dedicatedAccount.data) return
    navigator.clipboard.writeText(dedicatedAccount.data.account_number)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedCoupon(couponCode.trim()), 400)
    return () => clearTimeout(timer)
  }, [couponCode])

  const coupon = useValidateCoupon(debouncedCoupon, amountCents, isOpen && step === "form")

  const minCents = selectedProvider?.min_amount_cents ?? 100
  const maxCents = selectedProvider?.max_amount_cents ?? undefined
  const belowMin = amountCents < minCents
  const aboveMax = maxCents !== undefined && amountCents > maxCents

  const handleFund = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!effectiveProviderCode || amountCents < 1 || belowMin || aboveMax) return
    setError(null)
    try {
      const result = await fundWallet.mutateAsync({
        provider_code: effectiveProviderCode,
        amount_cents: amountCents,
        ...(debouncedCoupon && coupon.data?.valid ? { coupon_code: debouncedCoupon } : {}),
      })

      if (effectiveProviderCode === "bank_transfer") {
        setFundingId(result.funding_id)
        setStep("bank-transfer-proof")
      } else if (result.checkout_url) {
        window.open(result.checkout_url, "_blank", "noopener,noreferrer")
        setCheckoutUrl(result.checkout_url)
        setSuccessMessage(
          "We opened checkout in a new tab. Once payment completes, your balance updates automatically.",
        )
        setStep("success")
      } else {
        setSuccessMessage("Your top-up request has been initiated.")
        setStep("success")
      }
    } catch (err) {
      if (err instanceof ApiError && err.errorCode && FUND_ERROR_MESSAGES[err.errorCode]) {
        setError(FUND_ERROR_MESSAGES[err.errorCode])
      } else if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError("This provider couldn't process that request. Please try a different provider.")
      }
    }
  }

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fundingId || !transferReference.trim()) return
    setError(null)
    try {
      await submitProof.mutateAsync({ fundingId, reference: transferReference.trim() })
      setSuccessMessage("Your transfer reference was recorded. Finance will confirm it shortly.")
      setStep("success")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't record that reference. Please try again.")
    }
  }

  const handleClose = () => {
    setStep("form")
    setError(null)
    setCouponCode("")
    setDebouncedCoupon("")
    setFundingId(null)
    setCheckoutUrl(null)
    setTransferReference("")
    setCopied(false)
    onClose()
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
            onClick={handleClose}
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
                onClick={handleClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            {step === "form" && (
              <form onSubmit={handleFund} className="p-6 space-y-5">
                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Amount input */}
                {!isDedicatedAccount && (
                  <div>
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-2">
                      Enter Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-primary">
                        {wallet?.currency_code === "NGN" || !wallet ? "₦" : wallet.currency_code}
                      </span>
                      <input
                        type="number"
                        min={0.01}
                        step={0.01}
                        value={amount || ""}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        placeholder="10,000"
                        className="w-full h-12 pl-12 pr-4 text-lg font-extrabold bg-muted/50 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary focus:bg-background transition-all"
                      />
                    </div>
                    {(belowMin || aboveMax) && (
                      <p className="text-[11px] text-destructive font-semibold mt-1.5">
                        {belowMin
                          ? `Minimum for this provider: ${formatCurrency(centsToAmount(minCents), wallet?.currency_code)}`
                          : `Maximum for this provider: ${formatCurrency(centsToAmount(maxCents ?? 0), wallet?.currency_code)}`}
                      </p>
                    )}
                  </div>
                )}

                {/* Preset Chips */}
                {!isDedicatedAccount && (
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
                        {formatCurrency(p, wallet?.currency_code)}
                      </button>
                    ))}
                  </div>
                )}

                {/* Payment Gateway Option */}
                <div>
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-2">
                    Select Payment Method
                  </label>
                  {providersLoading ? (
                    <div className="h-14 rounded-2xl bg-muted/50 animate-pulse" />
                  ) : !providers || providers.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No payment methods are available right now.</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {providers.map((provider) => (
                        <button
                          key={provider.code}
                          type="button"
                          onClick={() => setProviderCode(provider.code)}
                          className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
                            effectiveProviderCode === provider.code
                              ? "border-primary bg-brand-surface text-primary"
                              : "border-border text-foreground hover:border-primary/40"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{provider.display_name}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {provider.code === "bank_transfer"
                                ? "Manual confirmation"
                                : provider.code === DEDICATED_ACCOUNT_PROVIDER_CODE
                                  ? "Transfer anytime"
                                  : "Instant"}
                            </p>
                          </div>
                          {effectiveProviderCode === provider.code && <Check className="w-4 h-4 text-primary shrink-0" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dedicated Account panel */}
                {isDedicatedAccount && (
                  <div className="space-y-3">
                    {dedicatedAccount.isLoading ? (
                      <div className="h-32 rounded-2xl bg-muted/50 animate-pulse" />
                    ) : dedicatedAccount.isError ? (
                      <p className="text-xs text-destructive font-semibold">
                        {dedicatedAccount.error instanceof ApiError
                          ? (FUND_ERROR_MESSAGES[dedicatedAccount.error.errorCode ?? ""] ?? dedicatedAccount.error.message)
                          : "Couldn't load your dedicated account. Please try again."}
                      </p>
                    ) : dedicatedAccount.data ? (
                      <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                          <Building2 className="w-4 h-4 text-primary" />
                          <span>Your Dedicated Account</span>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                            Bank
                          </p>
                          <p className="text-sm font-bold text-foreground">{dedicatedAccount.data.bank_name}</p>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                            Account Number
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-lg font-black text-primary tracking-wide">
                              {dedicatedAccount.data.account_number}
                            </p>
                            <button
                              type="button"
                              onClick={handleCopyAccountNumber}
                              className="ml-auto flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background border border-border text-[11px] font-bold text-foreground hover:border-primary/40 transition-all"
                            >
                              {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copied ? "Copied" : "Copy"}</span>
                            </button>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                            Account Name
                          </p>
                          <p className="text-sm font-bold text-foreground">{dedicatedAccount.data.account_name}</p>
                        </div>
                      </div>
                    ) : null}

                    <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4">
                      <Landmark className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Transfer any amount from your bank app to this account, any time. Your wallet balance updates
                        automatically within moments — no need to confirm anything here.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full h-12 rounded-2xl bg-primary text-white font-extrabold text-sm shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all"
                    >
                      Done
                    </button>
                  </div>
                )}

                {/* Coupon Code */}
                {!isDedicatedAccount && (
                  <div>
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-2">
                      Coupon Code <span className="text-muted-foreground normal-case font-medium">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="WELCOME10"
                      className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 font-bold uppercase"
                    />
                    {debouncedCoupon && !coupon.isFetching && coupon.data && (
                      <p
                        className={cn(
                          "text-[11px] font-semibold mt-1.5",
                          coupon.data.valid ? "text-success" : "text-destructive",
                        )}
                      >
                        {coupon.data.valid
                          ? coupon.data.type === "percentage_bonus"
                            ? `${coupon.data.value}% bonus will be applied`
                            : coupon.data.type === "fixed_bonus"
                              ? `${formatCurrency(centsToAmount(coupon.data.value ?? 0), wallet?.currency_code)} bonus will be applied`
                              : `${coupon.data.value}% discount will be applied`
                          : (FUND_ERROR_MESSAGES[coupon.data.error ?? ""] ?? "That coupon isn't valid for this amount.")}
                      </p>
                    )}
                  </div>
                )}

                {/* Submit button */}
                {!isDedicatedAccount && (
                  <button
                    type="submit"
                    disabled={fundWallet.isPending || !effectiveProviderCode || amountCents < 1 || belowMin || aboveMax}
                    className="w-full h-12 rounded-2xl bg-primary text-white font-extrabold text-sm shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {fundWallet.isPending ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Proceed to Pay {formatCurrency(amount || 0, wallet?.currency_code)}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}

                {!isDedicatedAccount && (
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-success" />
                    <span>Secure payment via {selectedProvider?.display_name ?? "your provider"}</span>
                  </div>
                )}
              </form>
            )}

            {step === "bank-transfer-proof" && (
              <form onSubmit={handleSubmitProof} className="p-6 space-y-5">
                <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4">
                  <Landmark className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-xs text-muted-foreground leading-relaxed">
                    Complete the bank transfer for{" "}
                    <span className="font-bold text-foreground">{formatCurrency(amount, wallet?.currency_code)}</span>{" "}
                    using your bank's app, then paste the transfer reference below so Finance can verify it.
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-2">
                    Transfer Reference
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={255}
                    value={transferReference}
                    onChange={(e) => setTransferReference(e.target.value)}
                    placeholder="e.g. TXN-REF-88213445, sent from Zenith Bank"
                    className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 font-semibold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitProof.isPending || !transferReference.trim()}
                  className="w-full h-12 rounded-2xl bg-primary text-white font-extrabold text-sm shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitProof.isPending ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <span>Submit Reference</span>
                  )}
                </button>
              </form>
            )}

            {step === "success" && (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-success/10 text-success mx-auto flex items-center justify-center">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Top-Up Initiated</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">{successMessage}</p>
                {checkoutUrl && (
                  <a
                    href={checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                  >
                    Reopen checkout <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted transition-all mt-2"
                >
                  Done
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
