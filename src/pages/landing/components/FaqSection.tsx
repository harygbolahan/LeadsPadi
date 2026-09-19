import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Minus } from "lucide-react"

const FAQS = [
  {
    q: "Is CampaignHQ safe for my social media accounts?",
    a: "Yes, 100%. We utilize genuine human-verified direct actions that comply with platform algorithmic guidelines. We never request your passwords, and all campaigns run exclusively on public profiles and public post URLs.",
  },
  {
    q: "Which social media platforms do you support?",
    a: "CampaignHQ supports Instagram, X (Twitter), YouTube, TikTok, Telegram, and Facebook. Each platform features dedicated service modules tailored specifically to its algorithmic dynamics.",
  },
  {
    q: "How fast do campaigns start executing?",
    a: "Orders begin dispatching within 2 to 5 minutes of confirmation. Depending on the size of the campaign, delivery is paced naturally across hours to ensure organic retention and algorithmic safety.",
  },
  {
    q: "Can I target specific countries and demographics?",
    a: "Yes. You can target specific countries (e.g., Nigeria, United States, United Kingdom, Ghana, Kenya) or select Worldwide reach to match your target growth strategy.",
  },
  {
    q: "How does the Budget Refund & SLA Guarantee work?",
    a: "Your campaign funds are securely reserved for fulfillment. In the rare event any actions cannot be completed within our SLA timeframe, the unfulfilled amount is automatically returned directly to your wallet balance.",
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faqs" className="py-20 sm:py-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4 max-w-2xl mx-auto mb-14"
      >
        <span className="inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase bg-brand-surface text-brand dark:bg-brand/20 border border-brand-light dark:border-brand/30">
          FAQs
        </span>
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
          Got Questions? We've Got Answers
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
          Everything you need to know about CampaignHQ verified direct fulfillment and budget safety.
        </p>
      </motion.div>

      {/* Accordion Container with solid colors */}
      <div className="rounded-[36px] sm:rounded-[48px] bg-card border border-border p-6 sm:p-10 space-y-3 shadow-md shadow-brand/5">
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index
          return (
            <div
              key={index}
              className="rounded-2xl bg-muted/30 dark:bg-card border border-border overflow-hidden transition-all duration-200"
            >
              <button
                type="button"
                onClick={() => toggle(index)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-foreground cursor-pointer hover:text-brand transition-colors select-none"
              >
                <span>{faq.q}</span>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                    isOpen
                      ? "bg-brand text-white rotate-180"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 pb-6 text-sm sm:text-base text-muted-foreground font-medium leading-relaxed border-t border-border/60 pt-4">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
