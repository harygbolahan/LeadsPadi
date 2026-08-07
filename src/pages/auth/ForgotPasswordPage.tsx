import { useState } from "react"
import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react"
import { useForgotPassword } from "@/hooks/api/useAuth"
import { ApiError } from "@/lib/apiClient"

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
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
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
            <span>Reset your password</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            Enter your work email and we'll send you a link to reset your password
          </p>
        </div>

        {sent ? (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status" aria-live="polite">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>If that email address is registered, a reset link has been sent. Check your inbox.</span>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive" role="alert" aria-live="polite">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Work Email</label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={forgotPassword.isPending}
                className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span>{forgotPassword.isPending ? "Sending…" : "Send Reset Link"}</span>
                {!forgotPassword.isPending && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </>
        )}

        <div className="pt-2 text-center border-t border-border/60">
          <p className="text-xs text-muted-foreground">
            Remembered your password?{" "}
            <NavLink to="/login" className="text-primary font-bold hover:underline">
              Sign In
            </NavLink>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
