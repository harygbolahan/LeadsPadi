import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { Users, Heart, Eye, TrendingUp, ArrowUpRight } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"

const SERVICES = [
  {
    id: "followers",
    title: "Organic Followers",
    description: "Real accounts from active users who subscribe, follow, and engage with content in your target niche.",
    badge: "Most Popular",
    icon: Users,
    rate: "From ₦15 / unit",
  },
  {
    id: "engagement",
    title: "Authentic Engagement",
    description: "Targeted likes, retweets, quote posts, and custom replies that trigger recommendation algorithms.",
    badge: "Algorithm Boost",
    icon: Heart,
    rate: "From ₦12 / unit",
  },
  {
    id: "reach",
    title: "Massive Reach & Views",
    description: "Increase video views, YouTube watch hours, post impressions, and broadcast channel distribution.",
    badge: "Fast Delivery",
    icon: Eye,
    rate: "From ₦10 / unit",
  },
  {
    id: "growth",
    title: "Viral Momentum",
    description: "Strategic multi-channel pacing designed to maximize algorithmic momentum and retention.",
    badge: "100% SLA",
    icon: TrendingUp,
    rate: "From ₦20 / unit",
  },
]

export function ServicesSection() {
  const { isAuthenticated } = useAuthStore()

  return (
    <section id="services" className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4 max-w-2xl mx-auto mb-14"
      >
        <span className="inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase bg-brand-surface text-brand dark:bg-brand/20 border border-brand-light dark:border-brand/30">
          Our Services
        </span>
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
          Growth Across All Major Platforms
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
          Whether you're an independent creator, brand, or scaling agency, we provide verified engagement solutions tailored to your growth goals.
        </p>
      </motion.div>

      {/* Services Grid (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
        {SERVICES.map((service, index) => {
          const Icon = service.icon
          return (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="group relative rounded-[32px] bg-card border border-border p-7 sm:p-8 flex flex-col justify-between space-y-6 hover:border-brand hover:shadow-xl hover:shadow-brand/5 transition-all duration-300"
            >
              <div className="space-y-5 text-left">
                {/* Icon Container with solid brand background */}
                <div className="w-14 h-14 rounded-2xl bg-brand-surface dark:bg-brand/20 text-brand flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Icon className="w-7 h-7" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-foreground tracking-tight">
                    {service.title}
                  </h3>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between">
                <span className="text-xs font-bold text-brand bg-brand-surface dark:bg-brand/20 px-3 py-1 rounded-full border border-brand-light dark:border-brand/30">
                  {service.rate}
                </span>

                <NavLink
                  to={isAuthenticated ? "/campaigns/new" : "/register"}
                  className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground group-hover:bg-brand group-hover:text-white transition-colors"
                  aria-label={`Order ${service.title}`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </NavLink>
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
