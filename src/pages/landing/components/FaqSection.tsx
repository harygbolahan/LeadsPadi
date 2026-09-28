import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Minus } from "lucide-react"

const FAQS = [
  {
    q: "Is CampaignHQ safe for my account?",
    a: "Yes, 100% safe. We never ask for your password. All campaigns run on public profile links and public post URLs, complying fully with platform guidelines.",
  },
  {
    q: "How do I pay? Can I pay in Naira?",
    a: "Yes, absolutely! You can fund your wallet directly in Naira using Nigerian bank transfer, USSD, or local debit cards. Zero foreign exchange wahala or dollar card issues.",
  },
  {
    q: "How fast does delivery start?",
    a: "Most orders kick off automatically within 2 to 5 minutes of placing your order. Delivery is paced naturally to protect your account and maximize organic retention.",
  },
  {
    q: "Are these real accounts or bots that disappear?",
    a: "We deliver high-retention, real active accounts. Unlike low-quality bots that drop after a few days, our followers and engagement stick around to give your brand genuine social proof.",
  },
  {
    q: "What if my order is not completed?",
    a: "Zero stories. Any unfilled portion of your campaign is automatically refunded back to your CampaignHQ wallet balance so you never lose your money.",
  },
  {
    q: "Which platforms do you support?",
    a: "We support Instagram, TikTok, X (Twitter), YouTube, Telegram, and Facebook. Each platform has dedicated services tailored specifically to its algorithm.",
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
          Everything you need to know about our services. Have more questions? Our support team is always ready to help.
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
