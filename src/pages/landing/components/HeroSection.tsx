import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import {
  Rocket,
  ChevronDown,
  ArrowUpRight,
  Zap,
  CheckCircle2,
  Banknote,
  ShieldCheck,
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import heroIllustration from "@/assets/hero_illustration.png"

export function HeroSection() {
  const { isAuthenticated } = useAuthStore()

  const orbitingBadges = [
    {
      id: "quality",
      icon: CheckCircle2,
      iconColor: "text-emerald-600 dark:text-emerald-400",
      iconBg: "bg-emerald-50 dark:bg-emerald-950/60",
      title: "High Quality Services",
      subtitle: "100% Real Active Accounts",
      position: "top-6 left-4 sm:left-6",
      animation: { y: [0, -6, 0] },
      transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const },
    },
    {
      id: "delivery",
      icon: Rocket,
      iconColor: "text-brand",
      iconBg: "bg-brand-surface dark:bg-brand/20",
      title: "Fast Delivery",
      subtitle: "Starts in < 2 mins",
      position: "bottom-6 left-6",
      animation: { y: [0, 6, 0] },
      transition: { duration: 4.5, repeat: Infinity, ease: "easeInOut" as const, delay: 0.5 },
    },
    {
      id: "pricing",
      icon: Banknote,
      iconColor: "text-amber-600 dark:text-amber-400",
      iconBg: "bg-amber-50 dark:bg-amber-950/60",
      title: "Cheapest Naira Prices",
      subtitle: "From ₦10 per action",
      position: "top-6 right-6",
      animation: { y: [0, -5, 0] },
      transition: { duration: 4.2, repeat: Infinity, ease: "easeInOut" as const, delay: 1 },
    },
    {
      id: "sla",
      icon: ShieldCheck,
      iconColor: "text-brand",
      iconBg: "bg-brand-surface dark:bg-brand/20",
      title: "Money-Back Guarantee",
      subtitle: "Zero stories • Instant refund",
      position: "bottom-6 right-6",
      animation: { y: [0, 6, 0] },
      transition: { duration: 4.8, repeat: Infinity, ease: "easeInOut" as const, delay: 1.5 },
    },
  ]

  return (
    <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-24 overflow-hidden">
      {/* Subtle Background Glows */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-150 h-87.5 rounded-full blur-[130px] opacity-25 dark:opacity-15"
        style={{ backgroundColor: "var(--brand)" }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center text-center space-y-7 max-w-4xl mx-auto">
          {/* Top Status Pill Badge */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-light dark:border-brand/30 bg-brand-surface dark:bg-card px-4 py-1.5 shadow-xs"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white">
              <Zap className="w-3 h-3 fill-current" />
            </span>
            <span className="text-xs font-bold tracking-wide text-brand dark:text-brand-light uppercase">
              ⚡ Fast Delivery • Pay in Naira • Real Results
            </span>
          </motion.div>

          {/* Solid Color Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-foreground"
          >
            Grow Your Social Media. <br />
            <span className="text-brand">Get Real Results.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-2xl font-medium leading-relaxed"
          >
            Boost real followers, likes, comments, and views across Instagram, TikTok, X, and YouTube.
            Affordable Naira rates, instant wallet funding, and zero bot drops.
          </motion.p>

          {/* CTA Buttons with solid colors & micro-animations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-4 pt-2 w-full sm:w-auto"
          >
            <NavLink
              to={isAuthenticated ? "/campaigns/new" : "/register"}
              className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-brand text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-brand/25 hover:bg-brand-hover transition-all active:scale-[0.98]"
            >
              <Rocket className="w-5 h-5" />
              <span>Get Started Now</span>
              <ArrowUpRight className="w-4 h-4 opacity-80" />
            </NavLink>

            <a
              href="#how-it-works"
              className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-card border border-border text-foreground font-semibold text-base hover:bg-muted transition-all flex items-center justify-center gap-2 shadow-2xs"
            >
              <span>See How It Works</span>
              <ChevronDown className="w-4 h-4 opacity-70" />
            </a>
          </motion.div>
        </div>

        {/* Hero Visual Stage */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="relative mt-12 sm:mt-16 max-w-4xl mx-auto"
        >
          {/* Main Visual Container */}
          <div className="relative rounded-[32px] sm:rounded-[44px] bg-card border border-border p-6 sm:p-10 shadow-xl shadow-brand/5 dark:shadow-purple-950/20 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left Quick Pitch */}
              <div className="lg:col-span-6 space-y-4 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-surface dark:bg-muted border border-brand-light dark:border-border">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-brand dark:text-foreground">
                    Instant Delivery Engine
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                  Real Nigerian & Global Engagement
                </h3>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                  No ghost followers or fake bots that drop overnight. Build authentic social proof that helps your business sell and your content trend.
                </p>

                <div className="pt-2 flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {["user1", "user2", "user3", "user4"].map((u, i) => (
                      <img
                        key={i}
                        src={`https://picsum.photos/seed/${u}/80/80`}
                        alt="User"
                        className="w-8 h-8 rounded-full border-2 border-card object-cover"
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-foreground">
                    Trusted by 12,000+ Nigerian vendors, creators & brands
                  </span>
                </div>
              </div>

              {/* Right Illustration */}
              <div className="lg:col-span-6 flex items-center justify-center">
                <img
                  src={heroIllustration}
                  alt="Campaign Growth Preview"
                  className="w-full max-h-70 object-contain drop-shadow-md"
                />
              </div>
            </div>

            {/* Desktop Orbiting Badges with Lucide Icons */}
            {orbitingBadges.map((badge) => {
              const Icon = badge.icon
              return (
                <motion.div
                  key={badge.id}
                  animate={badge.animation}
                  transition={badge.transition}
                  className={`absolute ${badge.position} hidden md:flex items-center gap-3 rounded-full border border-border/80 bg-card/95 backdrop-blur-md px-4 py-2.5 shadow-md`}
                >
                  <div className={`w-8 h-8 rounded-full ${badge.iconBg} ${badge.iconColor} flex items-center justify-center font-bold`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-foreground block">
                      {badge.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {badge.subtitle}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Responsive Mobile Badges Grid (Displayed cleanly on small screens below the card) */}
          <div className="grid grid-cols-2 gap-3 mt-4 md:hidden">
            {orbitingBadges.map((badge) => {
              const Icon = badge.icon
              return (
                <div
                  key={badge.id}
                  className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3 shadow-2xs text-left"
                >
                  <div className={`w-8 h-8 rounded-xl ${badge.iconBg} ${badge.iconColor} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <span className="text-xs font-bold text-foreground block truncate">
                      {badge.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground block truncate">
                      {badge.subtitle}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Floating Platform Brand Badges */}
          <div className="absolute -top-5 -left-5 hidden lg:flex w-11 h-11 rounded-2xl bg-card border border-border shadow-md items-center justify-center p-2 text-foreground">
            <PlatformIcon platform="instagram" className="w-full h-full" />
          </div>
          <div className="absolute top-24 -right-7 hidden lg:flex w-11 h-11 rounded-2xl bg-card border border-border shadow-md items-center justify-center p-2 text-foreground">
            <PlatformIcon platform="twitter" className="w-full h-full" />
          </div>
          <div className="absolute -bottom-4 right-14 hidden lg:flex w-11 h-11 rounded-2xl bg-card border border-border shadow-md items-center justify-center p-2 text-foreground">
            <PlatformIcon platform="tiktok" className="w-full h-full" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
