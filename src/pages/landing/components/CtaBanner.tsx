import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight, Rocket } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"

export function CtaBanner() {
  const { isAuthenticated } = useAuthStore()

  return (
    <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative rounded-[36px] sm:rounded-[48px] bg-brand text-white p-8 sm:p-14 lg:p-18 text-center overflow-hidden shadow-2xl shadow-brand/25"
      >
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <span className="inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase bg-white/15 text-white border border-white/20">
            Start Today
          </span>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1]">
            Ready to Grow Your Social Media?
          </h2>

          <p className="text-base sm:text-lg text-purple-100 font-medium leading-relaxed">
            Whether you're an Instagram vendor, a content creator, or a growing business, launch your campaign in 2 minutes and get real results.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <NavLink
              to={isAuthenticated ? "/campaigns/new" : "/register"}
              className="w-full sm:w-auto h-13 px-9 rounded-2xl bg-white text-brand font-black text-base flex items-center justify-center gap-2 shadow-lg shadow-black/10 hover:bg-white/95 transition-all active:scale-[0.98]"
            >
              <Rocket className="w-5 h-5 text-brand" />
              <span>Get Started in 2 Minutes</span>
              <ArrowUpRight className="w-4 h-4" />
            </NavLink>

            <NavLink
              to="/login"
              className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-brand-active border border-white/25 text-white font-bold text-base hover:bg-brand-hover transition-all flex items-center justify-center"
            >
              <span>Sign In to Account</span>
            </NavLink>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
