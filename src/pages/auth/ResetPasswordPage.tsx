import { useState } from "react"
import { NavLink, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react"
import { useResetPassword } from "@/hooks/api/useAuth"
import { ApiError } from "@/lib/apiClient"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { AuthLayout } from "@/components/auth/AuthLayout"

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
    <AuthLayout
      title="Set a new password"
      subtitle="Ensure your new password is at least 8 characters long."
      badgeText="Password Reset"
      footer={
        <p className="text-xs font-medium text-muted-foreground">
          {done ? (
            <button type="button" onClick={() => navigate("/login")} className="text-primary font-semibold hover:underline">
              Go to Sign In
            </button>
          ) : (
            <>
              Remembered your password?{" "}
              <NavLink to="/login" className="text-primary font-semibold hover:underline">
                Sign In
              </NavLink>
            </>
          )}
        </p>
      }
    >
      {linkInvalid && !done ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive" role="alert">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            This reset link is missing or malformed. Request a new one from the{" "}
            <NavLink to="/forgot-password" className="underline">forgot password</NavLink> page.
          </span>
        </div>
      ) : done ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status" aria-live="polite">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Password reset successfully. Please sign in with your new password.</span>
        </div>
      ) : expired ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive" role="alert">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            This reset link has expired or was already used. Request a new one from the{" "}
            <NavLink to="/forgot-password" className="underline">forgot password</NavLink> page.
          </span>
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
              className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{resetPassword.isPending ? "Resetting..." : "Reset Password"}</span>
              {!resetPassword.isPending && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  )
}
