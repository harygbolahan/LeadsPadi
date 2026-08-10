import { useState } from "react"
import { NavLink, useNavigate, useSearchParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { ApiError } from "@/lib/apiClient"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { useResendVerificationPublic } from "@/hooks/api/useAuth"

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { login } = useAuthStore()
  const resendVerification = useResendVerificationPublic()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [totpCode, setTotpCode] = useState("")
  const [totpRequired, setTotpRequired] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [needsVerification, setNeedsVerification] = useState(false)
  const [verificationSent, setVerificationSent] = useState(false)

  const resetTotpStep = () => {
    setTotpRequired(false)
    setTotpCode("")
    setError(null)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNeedsVerification(false)
    setVerificationSent(false)
    setIsSubmitting(true)

    try {
      await login({ email, password, totp_code: totpRequired ? totpCode : undefined })
      const redirect = searchParams.get("redirect")
      navigate(redirect && redirect.startsWith("/") ? redirect : "/dashboard")
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errorCode === "INVALID_TWO_FACTOR_CODE") {
          setTotpRequired(true)
          setError(totpCode ? "That code didn't work. Try again." : "Enter the 6-digit code from your authenticator app.")
        } else if (err.errorCode === "EMAIL_VERIFICATION_REQUIRED") {
          setError("Please verify your email before signing in.")
          setNeedsVerification(true)
        } else if (err.errorCode === "TOO_MANY_ATTEMPTS") {
          setError("Too many attempts. Please wait a moment and try again.")
        } else {
          setError(err.message)
        }
      } else {
        setError("Something went wrong. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResendVerification = async () => {
    try {
      await resendVerification.mutateAsync({ email })
      setVerificationSent(true)
    } catch {
      // Resend is enumeration-safe and near-unconditional server-side; a failure
      // here is almost always a rate limit. Leave the existing error banner up.
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-card rounded-3xl border border-border/80 p-6 sm:p-8 shadow-2xl relative z-10 space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-2">
          <NavLink to="/" className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-2xl shadow-md shadow-primary/30">
            C
          </NavLink>
          <h1 className="text-2xl font-black text-foreground tracking-tight">
            <span>Welcome back</span>
          </h1>
          <p className="text-xs text-muted-foreground">Sign in to access your CampaignHQ portal</p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive" role="alert" aria-live="polite">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {needsVerification && (
          verificationSent ? (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status" aria-live="polite">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>If that email is registered and not yet verified, a new link is on its way. Check your inbox.</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendVerification.isPending || !email}
              className="w-full h-10 rounded-xl border border-border/80 bg-muted/50 text-foreground font-bold text-xs hover:bg-muted transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {resendVerification.isPending ? "Sending…" : "Resend verification email"}
            </button>
          )
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Username / Email Address</label>
            <input
              id="login-email"
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com or username"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>

          <PasswordInput
            id="login-password"
            label="Password"
            autoComplete="current-password"
            required
            value={password}
            onChange={setPassword}
            rightSlot={
              <NavLink to="/forgot-password" className="text-[11px] font-bold text-primary hover:underline">
                Forgot?
              </NavLink>
            }
          />

          {totpRequired && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label htmlFor="login-totp" className="text-xs font-bold text-foreground uppercase tracking-wider">Authentication Code</label>
                <button type="button" onClick={resetTotpStep} className="text-[11px] font-bold text-primary hover:underline">
                  Start over
                </button>
              </div>
              <input
                id="login-totp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                autoFocus
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
                className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono tracking-widest transition-all"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>{isSubmitting ? "Signing in…" : "Sign In to Dashboard"}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-2 text-center border-t border-border/60">
          <p className="text-xs text-muted-foreground">
            Don't have an account?{" "}
            <NavLink to="/register" className="text-primary font-bold hover:underline">
              Create Account
            </NavLink>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
