import { useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuthStore()
  const [name, setName] = useState("Oyekanmi Mubarak")
  const [email, setEmail] = useState("mubarak@company.com")

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    register(name, email)
    navigate("/dashboard")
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

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Oyekanmi Mubarak"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mubarak@company.com"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Password</label>
            <input
              type="password"
              required
              defaultValue="password123"
              placeholder="••••••••••••"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
          >
            <span>Create Account</span>
            <ArrowRight className="w-4 h-4" />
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
