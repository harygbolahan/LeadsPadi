import { NavLink, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react"

export function LoginPage() {
  const navigate = useNavigate()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    navigate("/")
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
          <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-2xl shadow-md shadow-primary/30">
            C
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-1.5">
            <span>Welcome back</span>
            <Sparkles className="w-4 h-4 text-primary" />
          </h1>
          <p className="text-xs text-muted-foreground">Sign in to access your CampaignHQ advertiser portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Work Email</label>
            <input
              type="email"
              required
              placeholder="mubarak@company.com"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">Password</label>
              <a href="#forgot" className="text-[11px] font-bold text-primary hover:underline">Forgot?</a>
            </div>
            <input
              type="password"
              required
              placeholder="••••••••••••"
              className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs sm:text-sm shadow-md shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
          >
            <span>Sign In to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center border-t border-border/60">
          <p className="text-xs text-muted-foreground">
            Don't have an advertiser account?{" "}
            <NavLink to="/register" className="text-primary font-bold hover:underline">
              Create Account
            </NavLink>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
