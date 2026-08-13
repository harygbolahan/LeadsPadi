import { useEffect, useRef, useState } from "react"
import { NavLink, useParams } from "react-router-dom"
import { AlertCircle, CheckCircle2, Loader2, ArrowRight } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useVerifyEmail } from "@/hooks/api/useAuth"
import { ApiError } from "@/lib/apiClient"
import { AuthLayout } from "@/components/auth/AuthLayout"

export function VerifyEmailPage() {
  const { id, hash } = useParams<{ id: string; hash: string }>()
  const { isAuthenticated, isInitializing } = useAuthStore()
  const verifyEmail = useVerifyEmail()
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)
  const attempted = useRef(false)

  useEffect(() => {
    if (isInitializing || !isAuthenticated || !id || !hash || attempted.current) return
    attempted.current = true

    verifyEmail.mutate(
      { id, hash },
      {
        onSuccess: (res) => setResult({ ok: true, message: res.message }),
        onError: (err) => {
          const message =
            err instanceof ApiError
              ? err.errorCode === "LINK_EXPIRED" || err.status === 410
                ? "This verification link is invalid or has expired."
                : err.message
              : "Something went wrong. Please try again."
          setResult({ ok: false, message })
        },
      },
    )
  }, [isInitializing, isAuthenticated, id, hash, verifyEmail])

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Confirming your email address helps secure your account and wallet operations."
      badgeText="Account Security"
    >
      {isInitializing ? (
        <div className="flex flex-col items-center justify-center gap-2 text-xs font-semibold text-muted-foreground py-6">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span>Loading...</span>
        </div>
      ) : !isAuthenticated ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/50 p-3 text-xs font-semibold text-foreground">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Sign in with the account this email belongs to, then click the verification link again.</span>
          </div>
          <NavLink
            to={`/login?redirect=${encodeURIComponent(`/verify-email/${id}/${hash}`)}`}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </NavLink>
        </div>
      ) : verifyEmail.isPending || !result ? (
        <div className="flex flex-col items-center justify-center gap-2 text-xs font-semibold text-muted-foreground py-6">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span>Verifying your email...</span>
        </div>
      ) : result.ok ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400" role="status">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{result.message}</span>
          </div>
          <NavLink
            to="/dashboard"
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </NavLink>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive" role="alert">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{result.message}</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            You can request a new verification email from{" "}
            <NavLink to="/settings" className="text-primary font-semibold hover:underline">Settings</NavLink>.
          </p>
        </div>
      )}
    </AuthLayout>
  )
}
