import { motion } from "framer-motion"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react"

interface PlatformShowcaseProps {
  onSelectPlatform: (platformId: string) => void
}

const PLATFORMS = [
  { id: "instagram", name: "Instagram", badge: "Followers & Reels", rotation: "sm:-rotate-12", delay: 0 },
  { id: "twitter", name: "X (Twitter)", badge: "Likes & Retweets", rotation: "sm:-rotate-6", delay: 0.1 },
  { id: "facebook", name: "Facebook", badge: "Page & Groups", rotation: "sm:rotate-0", delay: 0.2 },
  { id: "tiktok", name: "TikTok", badge: "Views & Saves", rotation: "sm:rotate-6", delay: 0.3 },
  { id: "youtube", name: "YouTube", badge: "Subs & Watch Time", rotation: "sm:rotate-12", delay: 0.4 },
  { id: "telegram", name: "Telegram", badge: "Channel Members", rotation: "sm:rotate-16", delay: 0.5 },
]

export function PlatformShowcase({ onSelectPlatform }: PlatformShowcaseProps) {
  return (
    <section id="platforms" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="rounded-[36px] sm:rounded-[44px] bg-card border border-border p-6 sm:p-12 lg:p-14 shadow-xl shadow-brand/5 dark:shadow-purple-950/20 overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Description Column */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-light dark:border-brand/30 bg-brand-surface dark:bg-card px-3.5 py-1 text-xs font-bold text-brand uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>All Major Platforms</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground leading-[1.15]">
              Boost Your Social Presence on Every Network.
            </h2>

            <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
              Whether you run an Instagram vendor shop, a personal brand, a YouTube channel, or a digital agency, we provide real, reliable growth across all major networks.
            </p>

            <ul className="space-y-3 pt-2 text-sm font-semibold text-foreground">
              <li className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span>Pay easily in Naira (Bank transfer, USSD & Cards)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span>Real Nigerian & Worldwide audience options</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span>100% safe — zero passwords needed, zero bot drops</span>
              </li>
            </ul>

            <div className="pt-2">
              <a
                href="#calculator"
                className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline"
              >
                <span>Check campaign rates per platform</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Platform Cards */}
          <div className="lg:col-span-7 flex items-center justify-center py-6 sm:py-10">
            {/* Desktop / Tablet Fanned Deck + Mobile Flex Grid */}
            <div className="grid grid-cols-3 sm:flex sm:items-center sm:justify-center isolate gap-3 sm:gap-0 sm:-space-x-5 w-full sm:w-auto">
              {PLATFORMS.map((plat) => (
                <motion.div
                  key={plat.id}
                  whileHover={{ y: -16, scale: 1.08, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  onClick={() => {
                    onSelectPlatform(plat.id)
                    document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" })
                  }}
                  className={`relative ${plat.rotation} flex flex-col items-center justify-center w-full sm:w-36 sm:h-48 rounded-2xl sm:rounded-[32px] bg-card border border-border p-3 sm:p-5 shadow-md shadow-black/5 dark:shadow-purple-950/20 cursor-pointer transition-all duration-300 hover:z-30 hover:border-brand hover:shadow-2xl hover:shadow-brand/20 group select-none`}
                >
                  <div className="w-11 h-11 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-muted/60 dark:bg-muted flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-110 transition-transform">
                    <PlatformIcon platform={plat.id} className="w-6 h-6 sm:w-9 sm:h-9" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-foreground block text-center truncate max-w-full">
                    {plat.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-medium hidden sm:block text-center mt-1 truncate max-w-full">
                    {plat.badge}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </motion.div>
    </section>
  )
}
