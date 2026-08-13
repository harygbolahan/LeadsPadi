import { useState } from "react"
import { NavLink } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowUpRight, ChevronDown, Rocket, TrendingUp,
  ShieldCheck, Zap, Users, Heart, Eye, Plus, Minus, Star,
  Globe, Menu, X, Sun, Moon, CheckCircle2, Award, Sparkles, Filter
} from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useUIStore } from "@/stores/uiStore"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { cn, formatCurrency, formatNumber } from "@/lib/utils"

import heroIllustration from "@/assets/hero_illustration.png"
import ctaIllustration from "@/assets/cta_illustration.png"

const PLATFORMS_DATA = [
  { id: "twitter", name: "Twitter / X", actions: "Retweets, Likes, Follows, Replies", defaultRate: 15, icon: "twitter", color: "bg-black text-white" },
  { id: "instagram", name: "Instagram", actions: "Followers, Post Likes, Reels Shares", defaultRate: 20, icon: "instagram", color: "bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white" },
  { id: "youtube", name: "YouTube", actions: "Subscribers, Video Likes, Watch Hours", defaultRate: 35, icon: "youtube", color: "bg-red-600 text-white" },
  { id: "tiktok", name: "TikTok", actions: "Followers, Video Likes, Favorites", defaultRate: 18, icon: "tiktok", color: "bg-slate-900 text-cyan-400" },
  { id: "telegram", name: "Telegram", actions: "Channel Members, Post Views", defaultRate: 12, icon: "telegram", color: "bg-sky-500 text-white" },
  { id: "facebook", name: "Facebook", actions: "Page Likes, Group Members, Post Shares", defaultRate: 25, icon: "facebook", color: "bg-blue-600 text-white" },
]

const LIVE_TICKER_ITEMS = [
  { text: "1,000 Instagram Followers delivered", time: "2 mins ago", platform: "instagram" },
  { text: "5,000 X Retweets & Likes completed", time: "4 mins ago", platform: "twitter" },
  { text: "2,500 YouTube Subscribers fulfilled", time: "7 mins ago", platform: "youtube" },
  { text: "10,000 TikTok Video Views delivered", time: "11 mins ago", platform: "tiktok" },
  { text: "500 Telegram Channel Members joined", time: "15 mins ago", platform: "telegram" },
]

const SERVICES_CATALOG = [
  {
    id: "followers",
    platform: "all",
    title: "Organic Followers & Subscribers",
    description: "Real accounts from verified profiles who subscribe, follow, and engage with content in your target niche.",
    badge: "Most Popular",
    icon: Users,
    dark: false,
    rate: "From ₦15/unit",
  },
  {
    id: "engagement",
    platform: "twitter",
    title: "Authentic Engagement (Likes & Retweets)",
    description: "Boost retweets, quote posts, video likes, and custom comments that trigger social media algorithm recommendation engines.",
    badge: "Algorithm Boost",
    icon: Heart,
    dark: true,
    rate: "From ₦12/unit",
  },
  {
    id: "views",
    platform: "youtube",
    title: "Massive Reach & Video Views",
    description: "Amplify post impressions, YouTube watch hours, TikTok view counts, and Telegram channel broadcast reach.",
    badge: "Fast Delivery",
    icon: Eye,
    dark: true,
    rate: "From ₦10/unit",
  },
  {
    id: "geotargeted",
    platform: "all",
    title: "Geo-Targeted Country Campaigns",
    description: "Filter campaign delivery by specific target demographics (Nigeria, US, UK, EU, SA) for localized brand authority.",
    badge: "100% Verified",
    icon: Globe,
    dark: false,
    rate: "From ₦25/unit",
  },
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
    title: "Campaign Budget Allocation",
    short: "Funds are safely allocated for campaign tasks.",
    detail: "Your campaign cost is calculated transparently based on your target engagement volume. You only pay for 100% verified results."
  },
  {
    step: "03",
    title: "Automated Campaign Dispatch & Execution",
    short: "Real targeted engagements execute immediately upon order placement.",
    detail: "Our automated dispatch engine executes your campaign across verified active channels in your target regions."
  },
  {
    step: "04",
    title: "Real-Time Proof Verification Engine",
    short: "Automated proof sampling & anti-fraud verification.",
    detail: "Submissions undergo automated verification checks combined with manual proof sampling to ensure authentic engagements and zero bot activity."
  },
  {
    step: "05",
    title: "Instant Campaign Delivery",
    short: "Incremental progress as engagements pass SLA.",
    detail: "Your campaign budget delivers 100% verified engagements. Any unused campaign budget remains fully refundable."
  },
  {
    step: "06",
    title: "Analytics & Scale Optimization",
    short: "Track real-time fulfillment rates & export proof logs.",
    detail: "Monitor campaign completion velocity in real time, view geographic distribution of delivery, export proof validation logs, and duplicate high-performing campaigns with 1-click."
  }
]

const TESTIMONIALS_DATA = [
  {
    quote: "CampaignHQ delivered 25,000 verified retweets and likes for our Web3 launch in under 6 hours. The performance guarantee gave us complete peace of mind.",
    name: "Alex Thorne",
    role: "Head of Growth, Apex Protocol",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    rating: 5
  },
  {
    quote: "As a YouTube creator, reaching monetization thresholds used to take months. With CampaignHQ's targeted direct delivery, I passed watch-hour criteria safely and organically.",
    name: "Sarah Jenkins",
    role: "Tech Creator & Influencer",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    rating: 5
  },
  {
    quote: "We run multi-platform campaigns for over 30 client brands. CampaignHQ is the most reliable, transparent engagement marketplace in the industry.",
    name: "Michael Chen",
    role: "Managing Director, Momentum Media",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    rating: 5
  }
]

const FAQS = [
  {
    q: "How does CampaignHQ ensure engagements are authentic?",
    a: "Every submission undergoes multi-tier automated validation algorithms (checking account age, activity, link verification) combined with quality proof sampling.",
  },
  {
    q: "How does the Campaign Payment System work?",
    a: "When you launch a campaign, your budget is allocated securely for execution. Any unspent funds can be refunded or reused anytime.",
  },
  {
    q: "Can I target specific countries or niches?",
    a: "Yes! You can filter targeting by specific countries (e.g. Nigeria, United States, United Kingdom, Ghana, Kenya) or choose Worldwide reach.",
  },
  {
    q: "What is the minimum budget to create a campaign?",
    a: "You can launch a campaign with as few as 100 actions at a minimum rate of ₦10.00 per unit, making it suitable for both small creators and enterprise agencies.",
  },
  {
    q: "How fast do campaigns start executing?",
    a: "Campaign dispatch occurs within 60 seconds of launch. Average fulfillment time for 1,000 actions is under 2.4 hours.",
  }
]

export function LandingPage() {
  const { isAuthenticated } = useAuthStore()
  const { theme, setTheme } = useUIStore()

  // Calculator State & Filters
  const [selectedPlatform, setSelectedPlatform] = useState("instagram")
  const [calcQuantity, setCalcQuantity] = useState(1000)
  const [calcRate, setCalcRate] = useState(20)
  const [serviceFilter, setServiceFilter] = useState("all")
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [openProcess, setOpenProcess] = useState<number | null>(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handlePlatformChange = (platId: string) => {
    setSelectedPlatform(platId)
    const plat = PLATFORMS_DATA.find((p) => p.id === platId)
    if (plat) {
      setCalcRate(plat.defaultRate)
    }
  }

  const calcTotal = calcQuantity * calcRate

  const filteredServices = SERVICES_CATALOG.filter(
    (s) => serviceFilter === "all" || s.platform === serviceFilter || s.platform === "all"
  )

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-[#B9FF66] selection:text-black">
      {/* ── Top Announcement Ticker Bar ────────────────────────────────────────── */}
      <div className="bg-slate-950 text-white text-xs py-2 px-4 border-b border-slate-800 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#B9FF66] text-slate-950 font-black text-[10px] uppercase shrink-0">
              <Sparkles className="w-3 h-3 fill-current" /> Live Activity
            </span>
            <div className="animate-pulse flex items-center gap-3 font-medium text-slate-300 text-xs overflow-hidden text-ellipsis">
              {LIVE_TICKER_ITEMS.map((item, idx) => (
                <span key={idx} className="flex items-center gap-2 shrink-0">
                  <span>🔥 {item.text} • <span className="text-slate-400 font-normal">{item.time}</span></span>
                  {idx < LIVE_TICKER_ITEMS.length - 1 && <span className="text-slate-600">•</span>}
                </span>
              ))}
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 text-[11px] font-bold text-slate-400 shrink-0">
            <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 100% Refund Guarantee</span>
            <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> 24/7 Priority Support</span>
          </div>
        </div>
      </div>

      {/* ── High-Contrast Navigation Bar ────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b-2 border-slate-900/10 dark:border-slate-800">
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
            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl border-2 border-slate-900/20 dark:border-slate-800 bg-card text-foreground hover:bg-muted transition-all cursor-pointer shrink-0"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700" />}
            </button>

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

        {/* Mobile Navigation Drawer */}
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

      {/* ── Hero Section ────────────────────────────────────────────────── */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-32 overflow-hidden border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
          
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B9FF66]/20 border-2 border-slate-900 text-slate-950 dark:text-white text-xs font-black tracking-wide uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 fill-current" />
              Fast • Reliable • Guaranteed Fulfillment
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-black text-foreground tracking-tight leading-[1.1]"
            >
              Navigating Social Growth For Real Success With{" "}
              <span className="bg-[#B9FF66] text-slate-950 px-3 py-1 rounded-2xl border-2 border-slate-900 inline-block shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] my-1">
                Verified Direct
              </span>{" "}
              Engagement.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed"
            >
              Launch high-converting targeted campaigns across X, Instagram, YouTube, TikTok, and Telegram with guaranteed fulfillment and real-time SLA verification.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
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
            </motion.div>
          </div>

          {/* Hero Visual Stage */}
          <div className="pt-6 relative max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Social Platforms List */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-card border-2 border-slate-900 dark:border-slate-800 rounded-[28px] p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 relative">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">Supported Networks</span>
                    <span className="text-xs font-extrabold bg-[#B9FF66] text-slate-950 px-2 py-0.5 rounded border border-slate-900">Live Orders</span>
                  </div>

                  <div className="space-y-2.5">
                    {PLATFORMS_DATA.slice(0, 4).map((plat) => (
                      <div
                        key={plat.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-muted/40 border border-slate-900/10 dark:border-slate-800 hover:border-slate-900 hover:bg-muted transition-all group cursor-pointer"
                        onClick={() => {
                          handlePlatformChange(plat.id)
                          document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })
                        }}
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

              {/* Central Vector Illustration */}
              <div className="lg:col-span-7 relative flex items-center justify-center">
                
                {/* Floating Pill Badges */}
                <div className="absolute top-4 left-0 hidden md:flex items-center gap-2 bg-card border-2 border-slate-900 px-4 py-2 rounded-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-20 animate-bounce">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-black text-foreground">High Quality Delivery</span>
                </div>

                <div className="absolute bottom-6 right-0 hidden md:flex items-center gap-2 bg-card border-2 border-slate-900 px-4 py-2 rounded-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-20">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-black text-foreground">100% Budget Refundable</span>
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
                    <p className="text-xs text-slate-400">Automated proof sample verification & instant fulfillment</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">Live Delivery Network Active</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">COMPLETED ACTIONS</span>
                  <span className="text-2xl font-black text-white mt-1 block">10,482,900</span>
                </div>
                <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">TOTAL DELIVERED</span>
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

      {/* ── Supported Channels Grid ───────────────────────────────────────── */}
      <section className="py-12 bg-muted/30 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-center text-xs font-black uppercase tracking-widest text-muted-foreground">
            Trusted Multi-Platform Channel Engagement
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {PLATFORMS_DATA.map((plat) => (
              <button
                key={plat.id}
                type="button"
                onClick={() => {
                  handlePlatformChange(plat.id)
                  document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })
                }}
                className={cn(
                  "bg-card rounded-2xl border-2 p-4 text-center space-y-2 cursor-pointer transition-all",
                  selectedPlatform === plat.id
                    ? "border-slate-900 bg-[#B9FF66]/20 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                    : "border-slate-900/20 dark:border-slate-800 hover:border-slate-900 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                )}
              >
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mx-auto text-foreground">
                  <PlatformIcon platform={plat.id} className="w-5 h-5" />
                </div>
                <span className="text-xs font-black text-foreground block">{plat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services Section ──────────────────────────────────────────────── */}
      <section id="services" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                Services
              </span>
              <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
                Verified high-impact social growth services tailored for creators, brands, and digital agencies.
              </p>
            </div>

            {/* Platform Filter Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-muted-foreground flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" /> Filter:
              </span>
              {["all", "twitter", "youtube", "instagram"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setServiceFilter(filter)}
                  className={cn(
                    "px-3 py-1 rounded-xl text-xs font-black border-2 cursor-pointer transition-all capitalize",
                    serviceFilter === filter
                      ? "bg-slate-950 text-white border-slate-900 shadow-[2px_2px_0px_0px_rgba(185,255,102,1)]"
                      : "bg-card text-foreground border-slate-900/20 hover:border-slate-900"
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredServices.map((service) => {
              const ServiceIcon = service.icon
              return (
                <div
                  key={service.id}
                  className={cn(
                    "border-2 border-slate-900 rounded-[28px] p-8 min-h-[300px] flex flex-col justify-between transition-all hover:-translate-y-1 relative overflow-hidden group",
                    service.dark
                      ? "bg-slate-950 text-white shadow-[6px_6px_0px_0px_rgba(185,255,102,1)]"
                      : "bg-card text-foreground shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)]"
                  )}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn(
                        "font-black text-xl sm:text-2xl px-3 py-1 rounded-xl border-2 border-slate-900 inline-block shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]",
                        service.dark ? "bg-white text-slate-950" : "bg-[#B9FF66] text-slate-950"
                      )}>
                        {service.title}
                      </span>
                      <span className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-muted text-foreground border border-slate-900/20">
                        {service.rate}
                      </span>
                    </div>

                    <p className={cn("text-sm sm:text-base font-medium leading-relaxed max-w-sm", service.dark ? "text-slate-300" : "text-muted-foreground")}>
                      {service.description}
                    </p>
                  </div>

                  <div className={cn("flex items-center justify-between pt-6 border-t", service.dark ? "border-slate-800" : "border-slate-900/10")}>
                    <NavLink
                      to={isAuthenticated ? "/campaigns/new" : "/register"}
                      className={cn(
                        "flex items-center gap-3 text-sm font-black transition-colors",
                        service.dark ? "text-white group-hover:text-[#B9FF66]" : "text-foreground group-hover:text-primary"
                      )}
                    >
                      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-bold", service.dark ? "bg-[#B9FF66] text-slate-950" : "bg-slate-950 text-white")}>
                        <ArrowUpRight className={cn("w-5 h-5", !service.dark && "text-[#B9FF66]")} />
                      </div>
                      <span>Order Campaign</span>
                    </NavLink>
                    <ServiceIcon className={cn("w-16 h-16 opacity-10", service.dark ? "text-white" : "text-slate-900 dark:text-white")} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── WizardZ Banner CTA Box ────────────────────────────────────────── */}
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

      {/* ── Case Studies Section ────────────────────────────────────────── */}
      <section id="case-studies" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Case Studies
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
              Explore Real-Life Examples of Our Proven Digital Growth Success Through Verified Direct Fulfillment.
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

      {/* ── Our Working Process ─────────────────────────────────────────── */}
      <section id="process" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Our Working Process
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
              Step-by-Step Guide to Achieving Your Targeted Engagement Goals safely.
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

      {/* ── Interactive Campaign Cost Calculator ────────────────────────── */}
      <section id="pricing" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] inline-block">
              Pricing Calculator
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium">
              Select your platform and engagement volume for an instant transparent quote.
            </p>
          </div>

          <div className="bg-card border-2 border-slate-900 rounded-[32px] p-6 sm:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)] space-y-8">
            
            {/* Platform Selection Tabs */}
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-wider text-muted-foreground block">
                1. Choose Platform & Service Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {PLATFORMS_DATA.map((plat) => (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => handlePlatformChange(plat.id)}
                    className={cn(
                      "p-3 rounded-2xl border-2 text-left space-y-1 cursor-pointer transition-all",
                      selectedPlatform === plat.id
                        ? "bg-[#B9FF66] text-slate-950 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] font-black"
                        : "bg-muted/50 text-foreground border-slate-900/10 hover:border-slate-900 font-bold"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <PlatformIcon platform={plat.id} className="w-4 h-4" />
                      <span className="text-xs truncate">{plat.name}</span>
                    </div>
                    <span className="text-[10px] opacity-80 block font-semibold">₦{plat.defaultRate}/unit</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
              
              {/* Range Controls */}
              <div className="md:col-span-7 space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm font-extrabold">
                    <span>Target Quantity</span>
                    <span className="bg-[#B9FF66] text-slate-950 px-3 py-1 rounded-lg border border-slate-900 font-black text-base">
                      {formatNumber(calcQuantity)} Engagements
                    </span>
                  </div>

                  {/* Quantity Presets */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {[500, 1000, 2500, 5000, 10000, 25000].map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setCalcQuantity(qty)}
                        className={cn(
                          "px-2.5 py-1 rounded-lg text-xs font-black border transition-all cursor-pointer",
                          calcQuantity === qty
                            ? "bg-slate-950 text-white border-slate-900"
                            : "bg-muted text-muted-foreground border-slate-900/10 hover:border-slate-900"
                        )}
                      >
                        {qty >= 1000 ? `${qty / 1000}k` : qty}
                      </button>
                    ))}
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
                    <span>Rate per Unit</span>
                    <span className="bg-[#B9FF66] text-slate-950 px-3 py-1 rounded-lg border border-slate-900 font-black text-base">
                      ₦{calcRate}.00 / unit
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={1}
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

              {/* Price Output Box */}
              <div className="md:col-span-5 bg-slate-950 text-white rounded-[24px] border-2 border-slate-900 p-6 space-y-4 shadow-[4px_4px_0px_0px_rgba(185,255,102,1)]">
                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>Selected Network</span>
                  <span className="text-white font-black capitalize">{selectedPlatform}</span>
                </div>

                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>Target Volume</span>
                  <span className="text-white font-black">{formatNumber(calcQuantity)} units</span>
                </div>

                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>Unit Rate</span>
                  <span className="text-white font-black">₦{calcRate}.00 / unit</span>
                </div>

                <div className="border-t border-slate-800 pt-4 flex justify-between items-center">
                  <span className="text-xs font-black uppercase text-slate-400">TOTAL COST</span>
                  <span className="text-3xl font-black text-[#B9FF66]">{formatCurrency(calcTotal)}</span>
                </div>

                <NavLink
                  to={isAuthenticated ? "/campaigns/new" : "/register"}
                  className="w-full h-12 rounded-xl bg-[#B9FF66] text-slate-950 font-black text-sm flex items-center justify-center gap-2 border-2 border-slate-900 hover:bg-[#a8f54e] transition-all"
                >
                  <span>Launch This Campaign</span>
                  <ArrowUpRight className="w-4 h-4" />
                </NavLink>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials Section ────────────────────────────────────────── */}
      <section id="testimonials" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Testimonials
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-xl">
              Hear from Our Satisfied Clients: Read Our Testimonials to Learn More About Our Growth Marketplace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS_DATA.map((t, index) => (
              <div
                key={index}
                className="bg-card text-foreground border-2 border-slate-900 rounded-[28px] p-8 flex flex-col justify-between space-y-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.1)] hover:-translate-y-1 transition-all"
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

      {/* ── FAQ Section ─────────────────────────────────────────────────── */}
      <section id="faq" className="py-20 border-b-2 border-slate-900/10 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-4">
            <span className="bg-[#B9FF66] text-slate-950 font-black text-2xl sm:text-3xl px-4 py-1 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] inline-block">
              Frequently Asked Questions
            </span>
            <p className="text-sm sm:text-base text-muted-foreground font-medium">
              Everything you need to know about CampaignHQ verified direct fulfillment.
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
                    className="w-full p-6 text-left flex items-center justify-between gap-4 font-black text-base sm:text-lg text-foreground cursor-pointer"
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

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="bg-slate-950 text-white pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="bg-[#B9FF66] text-slate-950 border-2 border-slate-900 rounded-[32px] p-8 sm:p-12 text-center space-y-6 shadow-[8px_8px_0px_0px_rgba(255,255,255,0.2)]">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Ready to Skyrocket Your Social Presence?
            </h2>
            <p className="text-sm sm:text-base text-slate-900 font-bold max-w-xl mx-auto">
              Whether you’re a creator, brand, or agency, launch your first verified campaign today.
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
              © {new Date().getFullYear()} CampaignHQ. Enterprise Social Growth Platform. All rights reserved.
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
