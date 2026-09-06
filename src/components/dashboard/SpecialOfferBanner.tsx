import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronRight, ArrowRight } from "lucide-react"

function InstagramColorIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <defs>
        <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" stroke="url(#ig-grad)" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4" stroke="url(#ig-grad)" strokeWidth="2.2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="url(#ig-grad)" />
    </svg>
  )
}

export function SpecialOfferBanner() {
  const navigate = useNavigate()
  const [timeLeft, setTimeLeft] = useState(15363) // ~ 04:16:03

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 18000))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = String(Math.floor(timeLeft / 3600)).padStart(2, "0")
  const minutes = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, "0")
  const seconds = String(timeLeft % 60).padStart(2, "0")

  return (
    <div className="space-y-2.5">
      {/* Top Main Dark Banner */}
      <div
        onClick={() => navigate("/campaigns/new")}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d091e] via-[#160f33] to-[#0a1818] border border-primary/25 p-4 sm:p-5 text-white flex items-center justify-between gap-4 cursor-pointer hover:border-primary/50 transition-all duration-200 group shadow-sm"
      >
        {/* Glow ambient highlight */}
        <div className="absolute top-0 right-1/4 w-72 h-20 bg-primary/20 blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3.5 sm:gap-4.5 min-w-0">
          {/* Instagram Squircle badge */}
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <InstagramColorIcon className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <h3 className="text-sm sm:text-base font-extrabold tracking-tight truncate text-white">
                Save 30% on 3,000 Instagram Followers
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                TODAY ONLY
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-white/80">
              <span className="font-extrabold text-white">₦80,850</span>
              <span className="line-through text-white/50 text-[11px]">₦115,500</span>
              <span className="text-white/40">•</span>
              <span className="text-emerald-300 font-semibold">2 left</span>
              <span className="text-white/40">•</span>
              <span className="font-mono text-white/70 text-[11px] sm:text-xs">
                resets in {hours}:{minutes}:{seconds}
              </span>
            </div>
          </div>
        </div>

        {/* Right Arrow Action */}
        <div className="shrink-0 p-2 rounded-full bg-white/10 text-white/80 group-hover:bg-primary group-hover:text-white transition-colors">
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>

      {/* "View all offers ->" Pill */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => navigate("/campaigns/new")}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-border bg-card hover:bg-muted text-foreground text-xs font-extrabold transition-all shadow-2xs hover:shadow-xs group cursor-pointer"
        >
          <span>View all offers</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  )
}
