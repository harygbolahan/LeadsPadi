import { useState } from "react"
import { NavLink, useNavigate, useSearchParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react"
import { useResetPassword } from "@/hooks/api/useAuth"
import { ApiError } from "@/lib/apiClient"
import { PasswordInput } from "@/components/auth/PasswordInput"

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")
  const email = searchParams.get("email")

  const resetPassword = useResetPassword()
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [expired, setExpired] = useState(false)
  const [done, setDone] = useState(false)

  const linkInvalid = !token || !email
  const mismatch = passwordConfirmation.length > 0 && password !== passwordConfirmation

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setExpired(false)

    try {
      await resetPassword.mutateAsync({
        token: token!,
        email: email!,
        password,
        password_confirmation: passwordConfirmation,
      })
      setDone(true)
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errorCode === "LINK_EXPIRED" || err.status === 410) {
          setExpired(true)
        } else {
          const firstFieldError = err.errors && Object.values(err.errors)[0]?.[0]
          setError(firstFieldError ?? err.message)
        }
      } else {
        setError("Something went wrong. Please try again.")
      }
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
            <span>Set a new password</span>
          </h1>
        </div>

        {linkInvalid && !done ? (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive" role="alert">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              This reset link is missing or malformed. Request a new one from the{" "}
              <NavLink to="/forgot-password" className="underline">forgot password</NavLink> page.
            </span>
          </div>
        ) : done ? (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status" aria-live="polite">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Password reset successfully. Please sign in with your new password.</span>
          </div>
        ) : expired ? (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive" role="alert">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              This reset link has expired or was already used. Request a new one from the{" "}
              <NavLink to="/forgot-password" className="underline">forgot password</NavLink> page.
            </span>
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
              <PasswordInput
                id="reset-password"
                label="New Password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={setPassword}
                hint={<p className="mt-1 text-[11px] text-muted-foreground">At least 8 characters.</p>}
              />

              <PasswordInput
                id="reset-password-confirmation"
                label="Confirm New Password"
                autoComplete="new-password"
                required
                minLength={8}
                value={passwordConfirmation}
                onChange={setPasswordConfirmation}
                hint={
                  mismatch ? (
                    <p className="mt-1 text-[11px] font-semibold text-destructive">Passwords don't match.</p>
                  ) : undefined
                }
              />

              <button
                type="submit"
                disabled={resetPassword.isPending || mismatch}
                className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span>{resetPassword.isPending ? "Resetting…" : "Reset Password"}</span>
                {!resetPassword.isPending && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </>
        )}

        <div className="pt-2 text-center border-t border-border/60">
          <p className="text-xs text-muted-foreground">
            {done ? (
              <button type="button" onClick={() => navigate("/login")} className="text-primary font-bold hover:underline">
                Go to Sign In
              </button>
            ) : (
              <>
                Remembered your password?{" "}
                <NavLink to="/login" className="text-primary font-bold hover:underline">
                  Sign In
                </NavLink>
              </>
            )}
          </p>
        </div>
      </motion.div>
    </div>
  )
}
