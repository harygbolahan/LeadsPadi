import { useEffect, useRef, useState } from "react"
import { NavLink, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useVerifyEmail } from "@/hooks/api/useAuth"
import { ApiError } from "@/lib/apiClient"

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
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-card rounded-3xl border border-border/80 p-6 sm:p-8 shadow-2xl relative z-10 space-y-6 text-center"
      >
        <div className="flex flex-col items-center space-y-2">
          <NavLink to="/" className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-2xl shadow-md shadow-primary/30">
            C
          </NavLink>
          <h1 className="text-2xl font-black text-foreground tracking-tight">Verify your email</h1>
        </div>

        {isInitializing ? (
          <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground py-4">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Loading…</span>
          </div>
        ) : !isAuthenticated ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-border/80 bg-muted/50 px-3.5 py-2.5 text-xs font-semibold text-foreground text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Sign in with the account this email belongs to, then click the verification link again.</span>
            </div>
            <NavLink
              to={`/login?redirect=${encodeURIComponent(`/verify-email/${id}/${hash}`)}`}
              className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
            >
              Sign In
            </NavLink>
          </div>
        ) : verifyEmail.isPending || !result ? (
          <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground py-4">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Verifying your email…</span>
          </div>
        ) : result.ok ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 text-left" role="status">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{result.message}</span>
            </div>
            <NavLink
              to="/dashboard"
              className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
            >
              Go to Dashboard
            </NavLink>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive text-left" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{result.message}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              You can request a new verification email from{" "}
              <NavLink to="/settings" className="text-primary font-bold hover:underline">Settings</NavLink>.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  )
}
