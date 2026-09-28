import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowUpRight, TrendingUp, CheckCircle2 } from "lucide-react"

const CASE_STUDIES = [
  {
    tag: "Fashion Vendor & Boutique",
    metric: "+65% Increase in DM Orders",
    description: "A fashion boutique in Lagos ran targeted Instagram followers and Reels likes. In less than 30 days, their social proof surged, and customer trust translated to double the daily orders.",
    highlight: "Doubled daily customer orders",
  },
  {
    tag: "TikTok & YouTube Creator",
    metric: "350,000+ Real Video Views",
    description: "A lifestyle creator in Abuja used our TikTok views and comments package to break through algorithmic deadlocks. Two videos landed on the For You page with thousands of organic shares.",
    highlight: "Hit TikTok FYP & Trending",
  },
  {
    tag: "FinTech & Brand Launch",
    metric: "45,000 Active Community Members",
    description: "A Nigerian fintech company used our geo-targeted X (Twitter) retweets and Telegram community members to drive massive awareness on launch week without fake accounts.",
    highlight: "Zero bot drops • 100% active",
  },
]

export function CaseStudiesSection() {
  return (
    <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4 max-w-2xl mx-auto mb-14"
      >
        <span className="inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase bg-brand-surface text-brand dark:bg-brand/20 border border-brand-light dark:border-brand/30">
          Proven Outcomes
        </span>
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
          Real Growth. Real Results.
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
          See how Nigerian vendors, content creators, and businesses scale their reach and build credible brands.
        </p>
      </motion.div>

      {/* Grid of 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        {CASE_STUDIES.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
            whileHover={{ y: -6 }}
            className="rounded-[32px] bg-card border border-border p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:border-brand hover:shadow-xl hover:shadow-brand/5 transition-all duration-300 text-left"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  {item.tag}
                </span>
                <span className="w-8 h-8 rounded-full bg-brand-surface dark:bg-brand/20 text-brand flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>

              <h3 className="text-2xl font-black text-foreground tracking-tight">
                {item.metric}
              </h3>

              <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                {item.description}
              </p>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{item.highlight}</span>
              </span>

              <NavLink
                to="/register"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:text-brand-hover"
              >
                <span>Get Started</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
