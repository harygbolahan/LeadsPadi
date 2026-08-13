import { useState } from "react"
import { NavLink } from "react-router-dom"
import { ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react"
import { useForgotPassword } from "@/hooks/api/useAuth"
import { ApiError } from "@/lib/apiClient"
import { AuthLayout } from "@/components/auth/AuthLayout"

export function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword()
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      await forgotPassword.mutateAsync({ email })
      setSent(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.")
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your work email and we'll send you a link to reset your password."
      badgeText="Password Recovery"
      footer={
        <p className="text-xs font-medium text-muted-foreground">
          Remembered your password?{" "}
          <NavLink to="/login" className="text-primary font-semibold hover:underline">
            Sign In
          </NavLink>
        </p>
      }
    >
      {sent ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status" aria-live="polite">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>If that email address is registered, a reset link has been sent. Check your inbox.</span>
        </div>
      ) : (
        <>
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive" role="alert" aria-live="polite">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">
                Work Email
              </label>
              <input
                id="forgot-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full h-11 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={forgotPassword.isPending}
              className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{forgotPassword.isPending ? "Sending..." : "Send Reset Link"}</span>
              {!forgotPassword.isPending && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  )
}
