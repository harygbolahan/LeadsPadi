import { motion } from "framer-motion"

const STEPS = [
  {
    step: "1",
    title: "Choose Your Platform",
    description: "Select the platform and service you need. Instagram, TikTok, X (Twitter), YouTube, or Telegram — we've got you covered.",
  },
  {
    step: "2",
    title: "Set Your Budget in Naira",
    description: "Choose the exact number of followers, likes, or views you want. See your transparent Naira price immediately with zero hidden fees.",
  },
  {
    step: "3",
    title: "Pay & Watch It Deliver",
    description: "Fund your wallet easily via bank transfer or card. Your campaign starts delivering within minutes of placing your order.",
  },
  {
    step: "4",
    title: "Enjoy Real Growth",
    description: "Sit back and watch your numbers climb with real, active users who help boost your credibility and bring paying customers.",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-muted/30 border-y border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4 max-w-2xl mx-auto mb-16 sm:mb-20"
        >
          <span className="inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase bg-brand-surface text-brand dark:bg-brand/20 border border-brand-light dark:border-brand/30">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
            Simple Process, Powerful Results
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground font-medium leading-relaxed">
            Getting started is easy. In just four simple steps, you'll be on your way to growing your social media presence.
          </p>
        </motion.div>

        {/* Timeline Layout */}
        <div className="relative">
          {/* Vertical Connecting Center Line on Desktop */}
          <div className="hidden md:block absolute top-10 bottom-10 left-1/2 -translate-x-1/2 w-0.5 bg-brand/30" />

          <div className="space-y-8 sm:space-y-12">
            {STEPS.map((item, index) => {
              const isEven = index % 2 === 1
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, x: isEven ? 30 : -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`flex flex-col md:flex-row items-center justify-between gap-6 ${
                    isEven ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Text Content Card */}
                  <div className="w-full md:w-[44%] text-left">
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="rounded-[28px] bg-card border border-border p-6 sm:p-8 shadow-sm hover:border-brand hover:shadow-lg hover:shadow-brand/5 transition-all duration-300"
                    >
                      <div className="flex items-center gap-3 mb-3 md:hidden">
                        <span className="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center font-bold text-sm">
                          {item.step}
                        </span>
                        <h3 className="text-xl font-bold text-foreground">
                          {item.title}
                        </h3>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-3 hidden md:block">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed">
                        {item.description}
                      </p>
                    </motion.div>
                  </div>

                  {/* Center Numbered Node on Desktop */}
                  <div className="relative z-10 hidden md:flex w-12 h-12 rounded-full border-4 border-background bg-brand text-white font-black text-lg items-center justify-center shadow-lg shadow-brand/25">
                    {item.step}
                  </div>

                  {/* Empty Spacer Column for Alignment */}
                  <div className="hidden md:block md:w-[44%]" />
                </motion.div>
              )
            })}
          </div>
        </div>

      </div>
    </section>
  )
}
