import { useState } from "react"
import { NavLink, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowRight, AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { ApiError } from "@/lib/apiClient"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { useResendVerificationPublic } from "@/hooks/api/useAuth"
import { AuthLayout } from "@/components/auth/AuthLayout"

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
      // Resend is enumeration-safe
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your CampaignHQ dashboard and manage your social media campaigns."
      badgeText="Nigeria SMM Platform"
      footer={
        <p className="text-xs font-medium text-muted-foreground">
          Don't have an account?{" "}
          <NavLink to="/register" className="text-primary font-semibold hover:underline">
            Create Account
          </NavLink>
        </p>
      }
    >
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive" role="alert" aria-live="polite">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {needsVerification && (
        verificationSent ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status" aria-live="polite">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>If that email is registered and not yet verified, a new link is on its way. Check your inbox.</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleResendVerification}
            disabled={resendVerification.isPending || !email}
            className="w-full h-10 rounded-xl border border-border bg-muted text-foreground font-semibold text-xs hover:bg-muted/80 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {resendVerification.isPending ? "Sending..." : "Resend verification email"}
          </button>
        )
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">
            Username / Email Address
          </label>
          <input
            id="login-email"
            type="text"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com or username"
            className="w-full h-11 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors"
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
            <NavLink to="/forgot-password" className="text-[11px] font-semibold text-primary hover:underline">
              Forgot?
            </NavLink>
          }
        />

        {totpRequired && (
          <div className="p-3 rounded-xl bg-muted/50 border border-border space-y-2">
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="login-totp" className="text-xs font-semibold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                <span>Authentication Code</span>
              </label>
              <button type="button" onClick={resetTotpStep} className="text-[11px] font-semibold text-primary hover:underline">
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
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-mono tracking-widest text-center font-bold transition-colors"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{isSubmitting ? "Signing in..." : "Sign In to Dashboard"}</span>
          {!isSubmitting && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>
    </AuthLayout>
  )
}
