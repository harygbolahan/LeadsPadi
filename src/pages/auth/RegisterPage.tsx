import { useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight, AlertCircle } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { ApiError } from "@/lib/apiClient"
import { PasswordInput } from "@/components/auth/PasswordInput"

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuthStore()
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const mismatch = passwordConfirmation.length > 0 && password !== passwordConfirmation

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await register({
        name,
        username,
        email,
        phone,
        password,
        password_confirmation: passwordConfirmation,
      })
      navigate("/dashboard")
    } catch (err) {
      if (err instanceof ApiError) {
        const firstFieldError = err.errors && Object.values(err.errors)[0]?.[0]
        setError(firstFieldError ?? err.message)
      } else {
        setError("Something went wrong. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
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
            <span>Create Account</span>
          </h1>
          <p className="text-xs text-muted-foreground">Start launching high-conversion engagement campaigns</p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive" role="alert" aria-live="polite">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Full Name</label>
            <input
              id="register-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Popoola Oyindamola"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>

          <div>
            <label htmlFor="register-username" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Username</label>
            <input
              id="register-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="harry"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Email</label>
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="harry@example.com"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>

          <div>
            <label htmlFor="register-phone" className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Phone Number</label>
            <input
              id="register-phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 805 000 1111"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>

          <PasswordInput
            id="register-password"
            label="Password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={setPassword}
            hint={<p className="mt-1 text-[11px] text-muted-foreground">At least 8 characters.</p>}
          />

          <PasswordInput
            id="register-password-confirmation"
            label="Confirm Password"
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
            disabled={isSubmitting || mismatch}
            className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>{isSubmitting ? "Creating account…" : "Create Account"}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-2 text-center border-t border-border/60">
          <p className="text-xs text-muted-foreground">
            Already have an account?{" "}
            <NavLink to="/login" className="text-primary font-bold hover:underline">
              Sign In
            </NavLink>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
