import { NavLink } from "react-router-dom"
import { PlatformIcon } from "@/components/common/PlatformIcon"

export function LandingFooter() {
  return (
    <footer className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-[36px] bg-card border border-border p-8 sm:p-12 space-y-10 shadow-sm">
        
        {/* Top Row: Brand & Platform Icons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-border">
          <div className="space-y-3 max-w-sm text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-brand text-white flex items-center justify-center font-black text-lg shadow-sm">
                C
              </div>
              <span className="text-xl font-black tracking-tight text-foreground">
                Campaign<span className="text-brand">HQ</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
              Nigeria's most reliable social media growth platform. Real accounts, affordable Naira pricing, and instant delivery with zero stories.
            </p>
          </div>

          {/* Quick Platform Icons */}
          <div className="flex items-center gap-3 flex-wrap">
            {["instagram", "twitter", "youtube", "tiktok", "telegram", "facebook"].map((plat) => (
              <div
                key={plat}
                className="w-10 h-10 rounded-xl bg-muted/50 border border-border flex items-center justify-center text-foreground shadow-2xs hover:border-brand transition-colors"
              >
                <PlatformIcon platform={plat} className="w-5 h-5" />
              </div>
            ))}
          </div>
        </div>

        {/* Middle Row: Navigation Columns */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-left text-sm">
          <div className="space-y-3">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
              Navigation
            </h4>
            <ul className="space-y-2 text-muted-foreground font-medium">
              <li><a href="#services" className="hover:text-brand transition-colors">Services</a></li>
              <li><a href="#platforms" className="hover:text-brand transition-colors">Platforms</a></li>
              <li><a href="#how-it-works" className="hover:text-brand transition-colors">How It Works</a></li>
              <li><a href="#calculator" className="hover:text-brand transition-colors">Calculator</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
              Platforms
            </h4>
            <ul className="space-y-2 text-muted-foreground font-medium">
              <li><a href="#calculator" className="hover:text-brand transition-colors">Instagram Growth</a></li>
              <li><a href="#calculator" className="hover:text-brand transition-colors">Twitter / X Engagement</a></li>
              <li><a href="#calculator" className="hover:text-brand transition-colors">YouTube Subscribers</a></li>
              <li><a href="#calculator" className="hover:text-brand transition-colors">TikTok Video Views</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
              Company
            </h4>
            <ul className="space-y-2 text-muted-foreground font-medium">
              <li><a href="#testimonials" className="hover:text-brand transition-colors">Client Reviews</a></li>
              <li><a href="#faqs" className="hover:text-brand transition-colors">Frequently Asked</a></li>
              <li><NavLink to="/support" className="hover:text-brand transition-colors">Help & Support</NavLink></li>
              <li><NavLink to="/tutorials" className="hover:text-brand transition-colors">Platform Tutorials</NavLink></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
              Account
            </h4>
            <ul className="space-y-2 text-muted-foreground font-medium">
              <li><NavLink to="/login" className="hover:text-brand transition-colors">Sign In</NavLink></li>
              <li><NavLink to="/register" className="hover:text-brand transition-colors">Create Account</NavLink></li>
              <li><NavLink to="/dashboard" className="hover:text-brand transition-colors">Dashboard</NavLink></li>
              <li><NavLink to="/wallet" className="hover:text-brand transition-colors">Fund Wallet</NavLink></li>
            </ul>
          </div>
        </div>

        {/* Bottom Row: Copyright */}
        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
          <p>© {new Date().getFullYear()} CampaignHQ. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <NavLink to="/support" className="hover:text-brand transition-colors">Terms of Service</NavLink>
            <NavLink to="/support" className="hover:text-brand transition-colors">Privacy Policy</NavLink>
            <NavLink to="/support" className="hover:text-brand transition-colors">Contact Support</NavLink>
          </div>
        </div>

      </div>
    </footer>
  )
}
