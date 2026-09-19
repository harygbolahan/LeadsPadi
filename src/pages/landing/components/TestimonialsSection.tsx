import { motion } from "framer-motion"
import { Star } from "lucide-react"

const TESTIMONIALS = [
  {
    quote: "CampaignHQ delivered 25,000 verified retweets and impressions for our fintech app launch across Nigeria in under 6 hours. Funding with Naira and tracking proof verification in real-time gave our team complete confidence.",
    name: "Kelechi Amadi",
    role: "Head of Growth, PayLoom (Lagos)",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
    rating: 5,
  },
  {
    quote: "Building an engaged audience on Instagram and TikTok in Nigeria is tough with bot drops. CampaignHQ helped me reach real Nigerian followers who actually comment, share my reels, and patronize my boutique.",
    name: "Zainab Bello",
    role: "Fashion Creator & Brand Owner (Abuja)",
    avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=200",
    rating: 5,
  },
  {
    quote: "We manage social amplification campaigns for over 20 client brands across Lagos and Ghana. CampaignHQ's transparent ₦10-₦25 unit pricing and automated fulfillment make it the most reliable growth platform in the market.",
    name: "Seyi Ogundipe",
    role: "Managing Director, Apex Digital Agency (Ikeja)",
    avatar: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&q=80&w=200",
    rating: 5,
  },
]

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="relative py-24 sm:py-32 overflow-hidden bg-muted/20 border-t border-border">
      {/* Subtle Ambient background glow */}
      <div
        className="pointer-events-none absolute top-0 left-0 w-96 h-96 rounded-full blur-[140px] opacity-20 dark:opacity-10"
        style={{ backgroundColor: "var(--brand)" }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4 max-w-2xl mx-auto mb-16"
        >
          <span className="inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase bg-brand-surface text-brand dark:bg-brand/20 border border-brand-light dark:border-brand/30">
            Client Reviews
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
            Trusted by Creators & Brands Across Nigeria
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
            See how Nigerian creators, agency founders, and local businesses achieve compound social growth with CampaignHQ.
          </p>
        </motion.div>

        {/* Testimonials Cards Grid with solid colors & motion */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {TESTIMONIALS.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ y: -6 }}
              className="rounded-[32px] bg-card border border-border p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:border-brand hover:shadow-xl hover:shadow-brand/5 transition-all duration-300 text-left"
            >
              <div className="space-y-4">
                {/* Solid 5 Star Rating */}
                <div className="flex text-amber-500 gap-1">
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                  ))}
                </div>

                {/* Quotation */}
                <p className="text-sm sm:text-base text-foreground font-medium leading-relaxed italic">
                  "{item.quote}"
                </p>
              </div>

              {/* Author Info */}
              <div className="flex items-center gap-3.5 pt-4 border-t border-border">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-12 h-12 rounded-full border border-border object-cover"
                />
                <div>
                  <h4 className="text-sm font-bold text-foreground">
                    {item.name}
                  </h4>
                  <p className="text-xs text-muted-foreground font-medium">
                    {item.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
