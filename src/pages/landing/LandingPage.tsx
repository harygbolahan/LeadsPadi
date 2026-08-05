import { useState } from "react"
import { NavLink } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowUpRight, ChevronDown, Rocket, TrendingUp,
  ShieldCheck, Zap, Users, Heart, Eye, Plus, Minus, Star,
  Globe, Menu, X
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { cn, formatCurrency, formatNumber } from "@/lib/utils"

import heroIllustration from "@/assets/hero_illustration.png"
import ctaIllustration from "@/assets/cta_illustration.png"

const PLATFORMS_DATA = [
  { id: "twitter", name: "Twitter / X", actions: "Retweets, Likes, Follows, Replies", icon: "twitter", color: "bg-black text-white" },
  { id: "youtube", name: "YouTube", actions: "Subscribers, Video Likes, Watch Hours", icon: "youtube", color: "bg-red-600 text-white" },
  { id: "instagram", name: "Instagram", actions: "Followers, Post Likes, Reels Shares", icon: "instagram", color: "bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white" },
  { id: "tiktok", name: "TikTok", actions: "Followers, Video Likes, Favorites", icon: "tiktok", color: "bg-slate-900 text-cyan-400" },
  { id: "telegram", name: "Telegram", actions: "Channel Members, Post Views", icon: "telegram", color: "bg-sky-500 text-white" },
  { id: "facebook", name: "Facebook", actions: "Page Likes, Group Members, Post Shares", icon: "facebook", color: "bg-blue-600 text-white" },
]

const WORKING_PROCESS_STEPS = [
  {
    step: "01",
    title: "Configure Campaign & Target",
    short: "Select platform, specify requirements, set location targeting.",
    detail: "Choose your desired network (X, Instagram, YouTube, TikTok, Telegram), paste your target URL, set required actions (e.g. follow, like, retweet, comment), and select targeted countries or global reach."
  },
  {
    step: "02",
    title: "Escrow Lock & Budget Allocation",
    short: "Funds are safely locked in escrow until verified.",
    detail: "Your campaign budget is calculated transparently with a flat 10% platform fee and locked securely into smart escrow. You only pay for 100% verified task completions."
  },
  {
    step: "03",
    title: "Worker Dispatch & Task Execution",
    short: "Real active workers receive and execute tasks immediately.",
    detail: "Our automated dispatch engine distributes your campaign to over 50,000+ verified workers across target regions who complete individual engagements on genuine accounts."
  },
  {
    step: "04",
    title: "Real-Time Proof Verification Engine",
    short: "Automated proof sampling & anti-fraud verification.",
    detail: "Submissions undergo automated verification checks combined with manual proof sampling to ensure authentic engagements and zero bot activity."
  },
  {
    step: "05",
    title: "Automated Instant Payouts",
    short: "Incremental releases to workers as tasks pass SLA.",
    detail: "Once a worker submission passes validation, their micro-payout is credited instantly from escrow. Any unused campaign budget remains fully refundable."
  },
  {
    step: "06",
    title: "Analytics & Scale Optimization",
    short: "Track real-time fulfillment rates & export proof logs.",
    detail: "Monitor campaign completion velocity in real time, view geographic distribution of workers, export proof validation logs, and duplicate high-performing campaigns with 1-click."
  }
]

const TESTIMONIALS_DATA = [
  {
    quote: "CampaignHQ delivered 25,000 verified retweets and likes for our Web3 launch in under 6 hours. The escrow guarantee gave us complete peace of mind.",
    name: "Alex Thorne",
    role: "Head of Growth, Apex Protocol",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    rating: 5
  },
  {
    quote: "As a YouTube creator, reaching monetization thresholds used to take months. With CampaignHQ's targeted worker pool, I passed watch-hour criteria safely and organically.",
    name: "Sarah Jenkins",
    role: "Tech Creator & Influencer",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    rating: 5
  },
  {
    quote: "We run multi-platform campaigns for over 30 client brands. CampaignHQ is the most reliable, transparent escrow-backed engagement marketplace in the industry.",
    name: "Michael Chen",
    role: "Managing Director, Momentum Media",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    rating: 5
  }
]

const FAQS = [
  {
    q: "How does CampaignHQ ensure worker actions are authentic?",
    a: "Every worker task submission undergoes multi-tier automated validation algorithms (checking account age, activity, link verification) combined with manual proof sampling. Rewards are held safely in escrow until task completion is verified.",
  },
  {
    q: "How does the Escrow Payment System work?",
    a: "When you launch a campaign, your budget is locked safely in escrow. Money is only released to workers incrementally as individual tasks pass SLA verification. Any unspent funds can be refunded or reused anytime.",
  },
  {
    q: "Can I target specific countries or niches?",
    a: "Yes! You can filter worker targeting by specific countries (e.g. Nigeria, United States, United Kingdom, Ghana, Kenya) or choose Worldwide to access our global worker pool.",
  },
  {
    q: "What is the minimum budget to create a campaign?",
    a: "You can launch a campaign with as few as 100 actions at a minimum rate of ₦10.00 per verified action, making it suitable for both small creators and enterprise agencies.",
  },
  {
    q: "How fast do campaigns start executing?",
    a: "Worker task dispatch occurs within 60 seconds of campaign launch. Average fulfillment time for 1,000 actions is under 2.4 hours.",
  }
]

export function LandingPage() {
  const { isAuthenticated } = useAuthStore()

  // Calculator State & Mobile Menu State
  const [calcQuantity, setCalcQuantity] = useState(1000)
  const [calcRate, setCalcRate] = useState(20)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [openProcess, setOpenProcess] = useState<number | null>(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const calcSubtotal = calcQuantity * calcRate
  const calcFee = calcSubtotal * 0.10
  const calcTotal = calcSubtotal + calcFee

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-[#B9FF66] selection:text-black">
      {/* ── Top High-Contrast Navigation Bar ────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          <NavLink to="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-slate-950 text-white flex items-center justify-center font-black text-xl sm:text-2xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(185,255,102,1)] sm:shadow-[3px_3px_0px_0px_rgba(185,255,102,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-all">
              C
            </div>
            <span className="text-lg sm:text-xl font-black tracking-tight text-foreground">
              Campaign<span className="bg-[#B9FF66] text-slate-950 px-1.5 py-0.5 rounded-md border border-slate-900/20 ml-1 text-xs sm:text-base">HQ</span>
            </span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-bold text-muted-foreground">
            <a href="#services" className="hover:text-foreground transition-colors">Services</a>
            <a href="#process" className="hover:text-foreground transition-colors">Process</a>
            <a href="#case-studies" className="hover:text-foreground transition-colors">Case Studies</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Calculator</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isAuthenticated ? (
              <NavLink
                to="/dashboard"
                className="h-9 sm:h-11 px-3 sm:px-6 rounded-xl sm:rounded-2xl bg-[#B9FF66] text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-[#a8f54e] active:translate-x-0.5 active:translate-y-0.5 transition-all shrink-0"
              >
                <span>Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </NavLink>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="h-9 sm:h-11 px-2.5 sm:px-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-extrabold text-foreground hover:bg-muted transition-colors flex items-center shrink-0"
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className="h-9 sm:h-11 px-3 sm:px-6 rounded-xl sm:rounded-2xl bg-slate-950 text-white dark:bg-primary font-black text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(185,255,102,1)] sm:shadow-[3px_3px_0px_0px_rgba(185,255,102,1)] hover:bg-slate-900 transition-all shrink-0"
                >
                  <span>Launch Campaign</span>
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </NavLink>
              </>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl border-2 border-slate-900 bg-background text-foreground hover:bg-muted md:hidden transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer for Landing Page */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-b-2 border-slate-900 bg-background/95 backdrop-blur-lg overflow-hidden"
            >
              <div className="px-4 pt-3 pb-6 space-y-4">
                <nav className="flex flex-col space-y-1 font-bold text-sm">
                  <a
                    href="#services"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-foreground hover:bg-muted transition-colors flex items-center justify-between"
                  >
                    <span>Services</span>
                    <ChevronDown className="w-4 h-4 -rotate-90 opacity-40" />
                  </a>
                  <a
                    href="#process"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-foreground hover:bg-muted transition-colors flex items-center justify-between"
                  >
                    <span>Process</span>
                    <ChevronDown className="w-4 h-4 -rotate-90 opacity-40" />
                  </a>
                  <a
                    href="#case-studies"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-foreground hover:bg-muted transition-colors flex items-center justify-between"
                  >
                    <span>Case Studies</span>
                    <ChevronDown className="w-4 h-4 -rotate-90 opacity-40" />
                  </a>
                  <a
                    href="#pricing"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-foreground hover:bg-muted transition-colors flex items-center justify-between"
                  >
                    <span>Calculator</span>
                    <ChevronDown className="w-4 h-4 -rotate-90 opacity-40" />
                  </a>
                  <a
                    href="#testimonials"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-foreground hover:bg-muted transition-colors flex items-center justify-between"
                  >
                    <span>Testimonials</span>
                    <ChevronDown className="w-4 h-4 -rotate-90 opacity-40" />
                  </a>
                  <a
                    href="#faq"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-foreground hover:bg-muted transition-colors flex items-center justify-between"
                  >
                    <span>FAQ</span>
                    <ChevronDown className="w-4 h-4 -rotate-90 opacity-40" />
                  </a>
                </nav>

                <div className="pt-3 border-t border-border/60 flex flex-col gap-2">
                  {isAuthenticated ? (
                    <NavLink
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full h-11 px-4 rounded-xl bg-[#B9FF66] text-slate-950 font-black text-sm flex items-center justify-center gap-2 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <span>Go to Dashboard</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </NavLink>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <NavLink
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="h-11 rounded-xl text-sm font-extrabold text-foreground bg-muted hover:bg-muted/80 flex items-center justify-center"
                      >
                        Sign In
                      </NavLink>
                      <NavLink
                        to="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="h-11 rounded-xl bg-slate-950 text-white font-black text-sm flex items-center justify-center gap-1.5 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(185,255,102,1)]"
                      >
                        <span>Launch</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </NavLink>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Hero Section (Goviraa + WizardZ Fusion) ────────────────────── */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-32 overflow-hidden border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
          
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B9FF66]/20 border-2 border-slate-900 text-slate-950 dark:text-white text-xs font-black tracking-wide uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 fill-current" />
              Fast • Reliable • Escrow-Backed Fulfillment
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-foreground tracking-tight leading-[1.1]">
              Navigating Social Growth For Real Success With{" "}
              <span className="bg-[#B9FF66] text-slate-950 px-3 py-1 rounded-2xl border-2 border-slate-900 inline-block shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] my-1">
                Verified Worker
              </span>{" "}
              Engagement.
            </h1>

            <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
              Launch high-converting targeted campaigns across X, Instagram, YouTube, TikTok, and Telegram with guaranteed escrow fulfillment and real-time SLA verification.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <NavLink
                to={isAuthenticated ? "/campaigns/new" : "/register"}
                className="w-full sm:w-auto h-14 px-8 rounded-2xl bg-slate-950 text-white font-black text-base border-2 border-slate-900 shadow-[5px_5px_0px_0px_rgba(185,255,102,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <Rocket className="w-5 h-5 text-[#B9FF66]" />
                <span>Launch Your First Campaign</span>
              </NavLink>
              <a
                href="#process"
                className="w-full sm:w-auto h-14 px-8 rounded-2xl bg-card border-2 border-slate-900 text-foreground font-black text-base shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] dark:shadow-[5px_5px_0px_0px_rgba(255,255,255,0.2)] hover:bg-muted transition-all flex items-center justify-center gap-2"
              >
                <span>See How It Works</span>
                <ChevronDown className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Hero Artwork & Stacked Social Platform Visual Stage */}
          <div className="pt-6 relative max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Stacked Fan-Out Social Platforms (Goviraa style) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-card border-2 border-slate-900 dark:border-slate-800 rounded-[28px] p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 relative">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Supported Networks</span>
                    <span className="text-xs font-extrabold bg-[#B9FF66] text-slate-950 px-2 py-0.5 rounded border border-slate-900">Live Escrow</span>
                  </div>

                  <div className="space-y-2.5">
                    {PLATFORMS_DATA.slice(0, 4).map((plat) => (
                      <div
                        key={plat.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-muted/40 border border-slate-900/10 dark:border-slate-800 hover:border-slate-900 hover:bg-muted transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shadow-xs", plat.color)}>
                            <PlatformIcon platform={plat.id} className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-foreground">{plat.name}</h4>
                            <p className="text-[11px] text-muted-foreground font-medium">{plat.actions}</p>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Central Vector Illustration & Floating Pill Badges */}
              <div className="lg:col-span-7 relative flex items-center justify-center">
                
                {/* Floating Pill Badges */}
                <div className="absolute top-4 left-0 hidden md:flex items-center gap-2 bg-card border-2 border-slate-900 px-4 py-2 rounded-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-20 animate-bounce">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-black text-foreground">High Quality Workers</span>
                </div>

                <div className="absolute bottom-6 right-0 hidden md:flex items-center gap-2 bg-card border-2 border-slate-900 px-4 py-2 rounded-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-20">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-black text-foreground">100% Escrow Refundable</span>
                </div>

                <div className="w-full max-w-md bg-[#B9FF66]/10 rounded-[36px] border-2 border-slate-900 p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
                  <img
                    src={heroIllustration}
                    alt="Digital Growth Vector Illustration"
                    className="w-full h-auto object-contain max-h-[320px] drop-shadow-md"
                  />
                </div>
              </div>
            </div>

            {/* Live Engine Fulfillment SLA Metrics Card */}
            <div className="mt-12 bg-slate-950 text-white rounded-[32px] border-2 border-slate-900 p-6 sm:p-8 shadow-[8px_8px_0px_0px_rgba(185,255,102,1)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#B9FF66] text-slate-950 flex items-center justify-center font-bold">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Live Campaign Fulfillment Engine</h3>
                    <p className="text-xs text-slate-400">Automated proof sample verification & instant escrow release</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">50,000+ Active Workers Online</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">COMPLETED ACTIONS</span>
                  <span className="text-2xl font-black text-white mt-1 block">10,482,900</span>
                </div>
                <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">WORKER PAYOUTS</span>
                  <span className="text-2xl font-black text-[#B9FF66] mt-1 block">₦250M+</span>
                </div>
                <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">FULFILLMENT SLA</span>
                  <span className="text-2xl font-black text-emerald-400 mt-1 block">99.4%</span>
                </div>
                <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AVG DELIVERY</span>
                  <span className="text-2xl font-black text-amber-400 mt-1 block">2.4 Hrs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Supported Channels Ticker / Grid Section ──────────────────────── */}
      <section className="py-12 bg-muted/30 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-center text-xs font-black uppercase tracking-widest text-muted-foreground">
            Trusted Multi-Platform Channel Engagement
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {PLATFORMS_DATA.map((plat) => (
              <div
                key={plat.id}
                className="bg-card rounded-2xl border-2 border-slate-900/20 dark:border-slate-800 p-4 text-center space-y-2 hover:border-slate-900 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mx-auto text-foreground">
                  <PlatformIcon platform={plat.id} className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-foreground block">{plat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services Section (WizardZ Green Highlight Badge Style) ──────── */}
      <section id="services" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Services
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
              At CampaignHQ, we offer a range of verified services to help businesses, creators, and agencies grow and succeed online.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1: Organic Followers (Light Card) */}
            <div className="bg-card text-foreground border-2 border-slate-900 rounded-[28px] p-8 min-h-[300px] flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)] transition-all hover:-translate-y-1 relative overflow-hidden group">
              <div className="space-y-4">
                <span className="bg-[#B9FF66] text-slate-950 font-black text-xl sm:text-2xl px-3 py-1 rounded-xl border-2 border-slate-900 inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  Organic Followers & Subscribers
                </span>
                <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed max-w-sm">
                  Real accounts from verified human workers who subscribe, follow, and engage with content in your target niche.
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-900/10">
                <NavLink
                  to="/register"
                  className="flex items-center gap-3 text-sm font-black text-foreground group-hover:text-primary transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-950 text-white flex items-center justify-center font-bold">
                    <ArrowUpRight className="w-5 h-5 text-[#B9FF66]" />
                  </div>
                  <span>Learn more</span>
                </NavLink>
                <Users className="w-16 h-16 text-slate-900/10 dark:text-white/10" />
              </div>
            </div>

            {/* Card 2: Authentic Engagement (Dark Card) */}
            <div className="bg-slate-950 text-white border-2 border-slate-900 rounded-[28px] p-8 min-h-[300px] flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(185,255,102,1)] transition-all hover:-translate-y-1 relative overflow-hidden group">
              <div className="space-y-4">
                <span className="bg-white text-slate-950 font-black text-xl sm:text-2xl px-3 py-1 rounded-xl border-2 border-slate-900 inline-block">
                  Authentic Engagement (Likes & Retweets)
                </span>
                <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-sm">
                  Boost retweets, quote posts, video likes, and custom comments that trigger social media algorithm recommendation engines.
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                <NavLink
                  to="/register"
                  className="flex items-center gap-3 text-sm font-black text-white group-hover:text-[#B9FF66] transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-[#B9FF66] text-slate-950 flex items-center justify-center font-bold">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                  <span>Learn more</span>
                </NavLink>
                <Heart className="w-16 h-16 text-white/10" />
              </div>
            </div>

            {/* Card 3: Massive Reach (Dark Card) */}
            <div className="bg-slate-950 text-white border-2 border-slate-900 rounded-[28px] p-8 min-h-[300px] flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(185,255,102,1)] transition-all hover:-translate-y-1 relative overflow-hidden group">
              <div className="space-y-4">
                <span className="bg-[#B9FF66] text-slate-950 font-black text-xl sm:text-2xl px-3 py-1 rounded-xl border-2 border-slate-900 inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  Massive Reach & Video Views
                </span>
                <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-sm">
                  Amplify post impressions, YouTube watch hours, TikTok view counts, and Telegram channel broadcast reach.
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                <NavLink
                  to="/register"
                  className="flex items-center gap-3 text-sm font-black text-white group-hover:text-[#B9FF66] transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-[#B9FF66] text-slate-950 flex items-center justify-center font-bold">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                  <span>Learn more</span>
                </NavLink>
                <Eye className="w-16 h-16 text-white/10" />
              </div>
            </div>

            {/* Card 4: Geo-Targeted Tasks (Light Card) */}
            <div className="bg-card text-foreground border-2 border-slate-900 rounded-[28px] p-8 min-h-[300px] flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)] transition-all hover:-translate-y-1 relative overflow-hidden group">
              <div className="space-y-4">
                <span className="bg-white dark:bg-slate-800 text-foreground font-black text-xl sm:text-2xl px-3 py-1 rounded-xl border-2 border-slate-900 inline-block">
                  Geo-Targeted Country Campaigns
                </span>
                <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed max-w-sm">
                  Filter worker fulfillment by specific target demographics (Nigeria, US, UK, EU, SA) for localized brand authority.
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-slate-900/10">
                <NavLink
                  to="/register"
                  className="flex items-center gap-3 text-sm font-black text-foreground group-hover:text-primary transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-950 text-white flex items-center justify-center font-bold">
                    <ArrowUpRight className="w-5 h-5 text-[#B9FF66]" />
                  </div>
                  <span>Learn more</span>
                </NavLink>
                <Globe className="w-16 h-16 text-slate-900/10 dark:text-white/10" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── WizardZ Banner CTA Box ("Let's make things happen") ───────────── */}
      <section className="py-12 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-100 dark:bg-slate-900 border-2 border-slate-900 rounded-[32px] p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            
            <div className="space-y-4 max-w-xl">
              <h3 className="text-3xl sm:text-4xl font-black text-slate-950 dark:text-white tracking-tight">
                Let's make things happen
              </h3>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                Contact us today to learn more about how our verified social media growth campaigns can help your business and channel grow exponentially.
              </p>
              <NavLink
                to={isAuthenticated ? "/campaigns/new" : "/register"}
                className="inline-flex items-center gap-2 h-14 px-8 rounded-2xl bg-slate-950 text-white dark:bg-[#B9FF66] dark:text-slate-950 font-black text-sm border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(185,255,102,1)] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
              >
                <span>Get your free proposal</span>
                <ArrowUpRight className="w-5 h-5" />
              </NavLink>
            </div>

            <div className="w-48 sm:w-64 flex-shrink-0 flex items-center justify-center">
              <img
                src={ctaIllustration}
                alt="CTA Graphic Illustration"
                className="w-full h-auto object-contain max-h-48 drop-shadow-md"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Case Studies Section (WizardZ Dark Container Style) ────────── */}
      <section id="case-studies" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Case Studies
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
              Explore Real-Life Examples of Our Proven Digital Growth Success Through Verified Worker Escrow Fulfillment.
            </p>
          </div>

          <div className="bg-slate-950 text-white rounded-[32px] border-2 border-slate-900 p-8 sm:p-12 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-800">
            
            <div className="space-y-4 pt-6 md:pt-0 md:pr-6">
              <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
                For a local e-commerce brand, we executed a targeted PPC & Retweet campaign that resulted in a <strong className="text-[#B9FF66]">50% increase in traffic</strong> and a 25% surge in sales.
              </p>
              <NavLink to="/register" className="inline-flex items-center gap-2 text-sm font-black text-[#B9FF66] hover:underline">
                <span>Learn more</span>
                <ArrowUpRight className="w-4 h-4" />
              </NavLink>
            </div>

            <div className="space-y-4 pt-6 md:pt-0 md:px-6">
              <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
                For a YouTube tech creator, we developed an authentic watch-hour strategy that resulted in first-page video ranking and a <strong className="text-[#B9FF66]">300% increase in organic reach</strong>.
              </p>
              <NavLink to="/register" className="inline-flex items-center gap-2 text-sm font-black text-[#B9FF66] hover:underline">
                <span>Learn more</span>
                <ArrowUpRight className="w-4 h-4" />
              </NavLink>
            </div>

            <div className="space-y-4 pt-6 md:pt-0 md:pl-6">
              <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
                For a FinTech startup, we created a Twitter and Telegram growth campaign that increased channel members by <strong className="text-[#B9FF66]">40,000 verified users</strong> in 14 days.
              </p>
              <NavLink to="/register" className="inline-flex items-center gap-2 text-sm font-black text-[#B9FF66] hover:underline">
                <span>Learn more</span>
                <ArrowUpRight className="w-4 h-4" />
              </NavLink>
            </div>

          </div>
        </div>
      </section>

      {/* ── Our Working Process (WizardZ Accordion Style) ──────────────── */}
      <section id="process" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Our Working Process
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
              Step-by-Step Guide to Achieving Your Targeted Engagement Goals safely with Escrow.
            </p>
          </div>

          <div className="space-y-4">
            {WORKING_PROCESS_STEPS.map((item, index) => {
              const isOpen = openProcess === index
              return (
                <div
                  key={item.step}
                  onClick={() => setOpenProcess(isOpen ? null : index)}
                  className={cn(
                    "rounded-[28px] border-2 border-slate-900 p-6 md:p-8 cursor-pointer transition-all duration-200 select-none",
                    isOpen
                      ? "bg-[#B9FF66] text-slate-950 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                      : "bg-card text-foreground shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] hover:bg-muted/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 sm:gap-6">
                      <span className="text-3xl sm:text-5xl font-black opacity-80">{item.step}</span>
                      <h3 className="text-lg sm:text-2xl font-black">{item.title}</h3>
                    </div>

                    <div className={cn(
                      "w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-slate-900 flex items-center justify-center font-black text-xl flex-shrink-0 transition-transform",
                      isOpen ? "bg-slate-950 text-white rotate-180" : "bg-muted text-foreground"
                    )}>
                      {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-6 pt-6 border-t-2 border-slate-900/20 text-sm sm:text-base font-medium leading-relaxed max-w-3xl">
                      {item.detail}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Interactive Campaign Cost Calculator (Goviraa + WizardZ) ───── */}
      <section id="pricing" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] inline-block">
              Pricing Calculator
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium">
              Calculate your exact campaign cost with zero hidden fees and instant escrow locking.
            </p>
          </div>

          <div className="bg-card border-2 border-slate-900 rounded-[32px] p-6 sm:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Range Controls (7 cols) */}
            <div className="md:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm font-extrabold">
                  <span>Number of Worker Actions</span>
                  <span className="bg-[#B9FF66] text-slate-950 px-3 py-1 rounded-lg border border-slate-900 font-black text-base">
                    {formatNumber(calcQuantity)} Actions
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={50000}
                  step={100}
                  value={calcQuantity}
                  onChange={(e) => setCalcQuantity(Number(e.target.value))}
                  className="w-full h-3 bg-muted rounded-lg appearance-none cursor-pointer accent-slate-950 dark:accent-[#B9FF66]"
                />
                <div className="flex justify-between text-xs font-bold text-muted-foreground">
                  <span>100</span>
                  <span>25,000</span>
                  <span>50,000</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm font-extrabold">
                  <span>Reward Rate per Worker</span>
                  <span className="bg-[#B9FF66] text-slate-950 px-3 py-1 rounded-lg border border-slate-900 font-black text-base">
                    ₦{calcRate}.00 / task
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={calcRate}
                  onChange={(e) => setCalcRate(Number(e.target.value))}
                  className="w-full h-3 bg-muted rounded-lg appearance-none cursor-pointer accent-slate-950 dark:accent-[#B9FF66]"
                />
                <div className="flex justify-between text-xs font-bold text-muted-foreground">
                  <span>₦10.00</span>
                  <span>₦50.00</span>
                  <span>₦100.00</span>
                </div>
              </div>
            </div>

            {/* Price Output Box (5 cols) */}
            <div className="md:col-span-5 bg-slate-950 text-white rounded-[24px] border-2 border-slate-900 p-6 space-y-4 shadow-[4px_4px_0px_0px_rgba(185,255,102,1)]">
              <div className="flex justify-between text-xs font-bold text-slate-300">
                <span>Worker Pool Subtotal</span>
                <span className="text-white font-black">{formatCurrency(calcSubtotal)}</span>
              </div>

              <div className="flex justify-between text-xs font-bold text-slate-300">
                <span>Platform Escrow Fee (10%)</span>
                <span className="text-white font-black">{formatCurrency(calcFee)}</span>
              </div>

              <div className="border-t border-slate-800 pt-4 flex justify-between items-center">
                <span className="text-xs font-black uppercase text-slate-400">TOTAL COST</span>
                <span className="text-3xl font-black text-[#B9FF66]">{formatCurrency(calcTotal)}</span>
              </div>

              <NavLink
                to={isAuthenticated ? "/campaigns/new" : "/register"}
                className="w-full h-12 rounded-xl bg-[#B9FF66] text-slate-950 font-black text-sm flex items-center justify-center gap-2 border-2 border-slate-900 hover:bg-[#a8f54e] transition-all"
              >
                <span>Launch This Order</span>
                <ArrowUpRight className="w-4 h-4" />
              </NavLink>
            </div>

          </div>
        </div>
      </section>

      {/* ── Testimonials Section (Goviraa Style) ───────────────────────── */}
      <section id="testimonials" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Testimonials
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
              Hear from Our Satisfied Clients: Read Our Testimonials to Learn More About Our Escrow Growth Marketplace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS_DATA.map((t, index) => (
              <div
                key={index}
                className="bg-card text-foreground border-2 border-slate-900 rounded-[28px] p-8 flex flex-col justify-between space-y-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.1)]"
              >
                <div className="space-y-4">
                  <div className="flex text-amber-500 gap-1">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed italic">
                    "{t.quote}"
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-border">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-12 h-12 rounded-full border-2 border-slate-900 object-cover"
                  />
                  <div>
                    <h4 className="text-base font-black text-foreground">{t.name}</h4>
                    <p className="text-xs text-muted-foreground font-bold">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ Accordion Section (WizardZ & Goviraa Style) ─────────────── */}
      <section id="faq" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] inline-block">
              Frequently Asked Questions
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium">
              Everything you need to know about CampaignHQ verified worker fulfillment and escrow security.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div
                  key={index}
                  className="bg-card border-2 border-slate-900 rounded-[24px] overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-6 text-left flex items-center justify-between gap-4 font-black text-base sm:text-lg text-foreground"
                  >
                    <span>{faq.q}</span>
                    <div className={cn(
                      "w-8 h-8 rounded-full border-2 border-slate-900 flex items-center justify-center font-black transition-transform",
                      isOpen ? "bg-[#B9FF66] text-slate-950 rotate-180" : "bg-muted text-foreground"
                    )}>
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm text-muted-foreground font-medium leading-relaxed border-t border-border pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA & Footer Section ─────────────────────────────────── */}
      <footer className="bg-slate-950 text-white pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="bg-[#B9FF66] text-slate-950 border-2 border-slate-900 rounded-[32px] p-8 sm:p-12 text-center space-y-6 shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)]">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Ready to Skyrocket Your Social Presence?
            </h2>
            <p className="text-sm sm:text-base text-slate-900 font-bold max-w-xl mx-auto">
              Whether you’re a creator, brand, or agency, launch your first verified worker campaign with escrow security today.
            </p>
            <NavLink
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 h-14 px-10 rounded-2xl bg-slate-950 text-white font-black text-base border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-900 transition-all"
            >
              <span>Get Started Now</span>
              <ArrowUpRight className="w-5 h-5 text-[#B9FF66]" />
            </NavLink>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-800 pt-8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#B9FF66] text-slate-950 flex items-center justify-center font-black text-xl border border-slate-900">
                C
              </div>
              <span className="text-lg font-black tracking-tight text-white">
                Campaign<span className="text-[#B9FF66]">HQ</span>
              </span>
            </div>

            <p className="text-xs text-slate-400 font-medium text-center sm:text-left">
              © {new Date().getFullYear()} CampaignHQ. Enterprise Escrow Social Growth Platform. All rights reserved.
            </p>

            <div className="flex items-center gap-6 text-xs font-bold text-slate-400">
              <NavLink to="/login" className="hover:text-white transition-colors">Sign In</NavLink>
              <NavLink to="/register" className="hover:text-white transition-colors">Register</NavLink>
              <NavLink to="/support" className="hover:text-white transition-colors">Support</NavLink>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
