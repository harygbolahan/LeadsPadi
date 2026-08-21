import { useState } from "react"
import { NavLink, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowRight, AlertCircle } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { ApiError } from "@/lib/apiClient"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { AuthLayout } from "@/components/auth/AuthLayout"

export function RegisterPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const referralCode = searchParams.get("ref") ?? undefined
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
        referral_code: referralCode,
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
    <AuthLayout
      title="Create Account"
      subtitle="Register your account to start managing engagement campaigns and funding your wallet."
      badgeText="Account Setup"
      footer={
        <p className="text-xs font-medium text-muted-foreground">
          Already have an account?{" "}
          <NavLink to="/login" className="text-primary font-semibold hover:underline">
            Sign In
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

      <form onSubmit={handleRegister} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="register-name" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Popoola Oyindamola"
              className="w-full h-10 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors"
            />
          </div>

          <div>
            <label htmlFor="register-username" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">
              Username
            </label>
            <input
              id="register-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="harry"
              className="w-full h-10 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="register-email" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">
              Email
            </label>
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="harry@example.com"
              className="w-full h-10 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors"
            />
          </div>

          <div>
            <label htmlFor="register-phone" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">
              Phone Number
            </label>
            <input
              id="register-phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 805 000 1111"
              className="w-full h-10 px-3.5 text-xs sm:text-sm bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors"
            />
          </div>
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
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
          {!isSubmitting && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>
    </AuthLayout>
  )
}
