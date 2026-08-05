import { useState } from "react"
import { NavLink } from "react-router-dom"
import {
  ArrowRight, TrendingUp, Sparkles, ChevronDown, Rocket
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { cn, formatCurrency, formatNumber } from "@/lib/utils"

const PLATFORMS_DATA = [
  { id: "twitter", name: "Twitter / X", actions: "Retweets, Likes, Follows, Replies", icon: "twitter" },
  { id: "youtube", name: "YouTube", actions: "Subscribers, Video Likes, Watch Hours", icon: "youtube" },
  { id: "instagram", name: "Instagram", actions: "Followers, Post Likes, Reels Shares", icon: "instagram" },
  { id: "tiktok", name: "TikTok", actions: "Followers, Video Likes, Favorites", icon: "tiktok" },
  { id: "telegram", name: "Telegram", actions: "Channel Members, Post Views", icon: "telegram" },
]

const FAQS = [
  {
    q: "How does CampaignHQ ensure worker actions are authentic?",
    a: "Every submission undergoes automated verification algorithms combined with manual proof sampling. Rewards are held safely in escrow until task completion is verified.",
  },
  {
    q: "How does the Escrow Payment System work?",
    a: "When you launch a campaign, funds are locked in escrow. Money is only paid to workers as individual verified completions occur. Any leftover funds are fully refundable.",
  },
  {
    q: "Can I target specific countries?",
    a: "Yes! You can specify target countries (e.g. Nigeria, United States, United Kingdom) or choose Worldwide to access our global worker pool.",
  },
  {
    q: "What is the minimum budget to create a campaign?",
    a: "You can start a campaign with as little as 10 actions at a minimum rate of ₦10.00 per verified action.",
  },
]

export function LandingPage() {
  const { isAuthenticated } = useAuthStore()

  // Calculator State
  const [calcQuantity, setCalcQuantity] = useState(1000)
  const [calcRate, setCalcRate] = useState(15)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const calcSubtotal = calcQuantity * calcRate
  const calcFee = calcSubtotal * 0.10
  const calcTotal = calcSubtotal + calcFee

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      {/* ── Top Navigation Bar ────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-xl shadow-md shadow-primary/30">
              C
            </div>
            <span className="text-lg sm:text-xl font-black tracking-tight text-foreground">
              Campaign<span className="text-primary">HQ</span>
            </span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#platforms" className="hover:text-foreground transition-colors">Networks</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing Calculator</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <NavLink
                to="/dashboard"
                className="h-10 px-5 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center gap-2 shadow-md shadow-primary/25 hover:bg-primary/90 transition-all"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </NavLink>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="h-10 px-4 rounded-xl text-xs font-bold text-foreground hover:bg-muted transition-colors flex items-center"
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className="h-10 px-5 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center gap-2 shadow-md shadow-primary/25 hover:bg-primary/90 transition-all"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero Section ────────────────────────────────────────────────── */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-32 overflow-hidden">
        {/* Background glow graphics */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-surface border border-brand-light text-primary text-xs font-bold shadow-xs">
            <Sparkles className="w-4 h-4" /> Next-Gen Social Growth Marketplace
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-foreground tracking-tight max-w-4xl mx-auto leading-[1.1]">
            Scale Your Social Reach With <span className="text-primary bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Verified Worker</span> Engagement.
          </h1>

          <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Launch high-converting targeted campaigns across Twitter, Instagram, YouTube, TikTok, and Telegram with guaranteed escrow fulfillment and real-time SLA verification.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <NavLink
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-primary text-white font-black text-sm shadow-xl shadow-primary/30 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
            >
              <Rocket className="w-5 h-5" />
              <span>Launch Your First Campaign</span>
            </NavLink>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto h-13 px-7 rounded-2xl bg-card border border-border/80 text-foreground font-extrabold text-sm hover:bg-muted transition-all flex items-center justify-center gap-2"
            >
              <span>See How It Works</span>
              <ChevronDown className="w-4 h-4" />
            </a>
          </div>

          {/* Floating Live Hero Card */}
          <div className="pt-10 max-w-4xl mx-auto">
            <div className="bg-card rounded-3xl border border-border/80 p-6 sm:p-8 shadow-2xl space-y-6 text-left relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center font-bold">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-foreground">Live Campaign Fulfillment Engine</h3>
                    <p className="text-xs text-muted-foreground">Automated proof sample verification & escrow release</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-success animate-ping" />
                  <span className="text-xs font-extrabold text-success uppercase tracking-wider">50,000+ Workers Active</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-muted/40 p-4 rounded-2xl border border-border/50">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">COMPLETED ACTIONS</span>
                  <span className="text-2xl font-black text-foreground">10,482,900</span>
                </div>
                <div className="bg-muted/40 p-4 rounded-2xl border border-border/50">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">WORKER PAYOUTS</span>
                  <span className="text-2xl font-black text-success">₦250M+</span>
                </div>
                <div className="bg-muted/40 p-4 rounded-2xl border border-border/50">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">FULFILLMENT SLA</span>
                  <span className="text-2xl font-black text-primary">99.4%</span>
                </div>
                <div className="bg-muted/40 p-4 rounded-2xl border border-border/50">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">AVG DELIVERY</span>
                  <span className="text-2xl font-black text-warning">2.4 Hrs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Supported Networks Grid ────────────────────────────────────── */}
      <section id="platforms" className="py-16 bg-muted/30 border-y border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">Supported Engagement Channels</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">Multi-platform targeting built for agencies, creators, and brands</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {PLATFORMS_DATA.map((p) => (
              <div key={p.id} className="bg-card rounded-3xl border border-border/80 p-5 text-center space-y-3 hover:border-primary/50 transition-all shadow-xs group">
                <div className="w-12 h-12 rounded-2xl bg-brand-surface text-primary flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <PlatformIcon platform={p.id} className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-foreground">{p.name}</h4>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{p.actions}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works (3 Steps) ──────────────────────────────────────── */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold text-primary uppercase tracking-wider">SIMPLE & TRANSPARENT</span>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">How CampaignHQ Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card rounded-3xl border border-border/80 p-7 shadow-sm space-y-4 relative">
              <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-xl">
                1
              </div>
              <h3 className="text-lg font-black text-foreground">Configure Campaign & Target</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Paste your target URL, set required actions, specify country targeting, and define worker rewards.
              </p>
            </div>

            <div className="bg-card rounded-3xl border border-border/80 p-7 shadow-sm space-y-4 relative">
              <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-xl">
                2
              </div>
              <h3 className="text-lg font-black text-foreground">Escrow Lock & Dispatch</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Budget is locked safely into escrow. Workers immediately receive task instructions and execute real engagements.
              </p>
            </div>

            <div className="bg-card rounded-3xl border border-border/80 p-7 shadow-sm space-y-4 relative">
              <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-xl">
                3
              </div>
              <h3 className="text-lg font-black text-foreground">Auto-Proof Verification</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Our verification engine checks completed tasks in real time and releases worker payouts incrementally.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Interactive Pricing Calculator ───────────────────────────────── */}
      <section id="pricing" className="py-16 bg-muted/30 border-y border-border/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold text-primary uppercase tracking-wider">TRANSPARENT PRICING</span>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">Campaign Cost Calculator</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">Calculate your exact campaign cost with no hidden fees</p>
          </div>

          <div className="bg-card rounded-3xl border border-border/80 p-6 sm:p-8 shadow-xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Controls (7 cols) */}
            <div className="md:col-span-7 space-y-5">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Number of Workers / Actions</span>
                  <span className="text-primary font-black">{formatNumber(calcQuantity)}</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={10000}
                  step={100}
                  value={calcQuantity}
                  onChange={(e) => setCalcQuantity(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Reward Rate per Worker (₦)</span>
                  <span className="text-primary font-black">₦{calcRate}.00</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={calcRate}
                  onChange={(e) => setCalcRate(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>
            </div>

            {/* Price Card (5 cols) */}
            <div className="md:col-span-5 bg-brand-surface border border-brand-light p-6 rounded-2xl space-y-3">
              <div className="flex justify-between text-xs text-muted-foreground font-medium">
                <span>Worker Pool Subtotal</span>
                <span className="font-bold text-foreground">{formatCurrency(calcSubtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground font-medium">
                <span>Platform Escrow Fee (10%)</span>
                <span className="font-bold text-foreground">{formatCurrency(calcFee)}</span>
              </div>
              <div className="border-t border-brand-light pt-3 flex justify-between items-center">
                <span className="font-extrabold text-foreground text-xs uppercase">TOTAL COST</span>
                <span className="font-black text-primary text-2xl">{formatCurrency(calcTotal)}</span>
              </div>
              <NavLink
                to={isAuthenticated ? "/campaigns/new" : "/register"}
                className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:bg-primary/90 transition-all pt-1"
              >
                <span>Launch This Order</span>
                <ArrowRight className="w-4 h-4" />
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Accordion Section ────────────────────────────────────────── */}
      <section id="faq" className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">Frequently Asked Questions</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">Everything you need to know about CampaignHQ</p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div key={index} className="bg-card rounded-2xl border border-border/80 overflow-hidden transition-all">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-foreground"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={cn("w-4 h-4 text-primary transition-transform", isOpen && "rotate-180")} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs text-muted-foreground leading-relaxed border-t border-border/40 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA Footer Section ───────────────────────────────────── */}
      <footer className="bg-card border-t border-border/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center font-black text-lg">
              C
            </div>
            <span className="text-base font-black tracking-tight text-foreground">
              Campaign<span className="text-primary">HQ</span>
            </span>
          </div>

          <p className="text-xs text-muted-foreground text-center sm:text-left">
            © {new Date().getFullYear()} CampaignHQ. All rights reserved. Enterprise Social Growth.
          </p>

          <div className="flex items-center gap-6 text-xs font-bold text-muted-foreground">
            <NavLink to="/login" className="hover:text-foreground">Sign In</NavLink>
            <NavLink to="/register" className="hover:text-foreground">Register</NavLink>
            <NavLink to="/support" className="hover:text-foreground">Support</NavLink>
          </div>
        </div>
      </footer>
    </div>
  )
}
