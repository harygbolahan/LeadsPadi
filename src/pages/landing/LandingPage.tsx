import { useState } from "react"
import { LandingNavbar } from "./components/LandingNavbar"
import { HeroSection } from "./components/HeroSection"
import { LiveMetricsBar } from "./components/LiveMetricsBar"
import { PlatformShowcase } from "./components/PlatformShowcase"
import { ServicesSection } from "./components/ServicesSection"
import { HowItWorksSection } from "./components/HowItWorksSection"
import { CampaignCalculator } from "./components/CampaignCalculator"
import { CaseStudiesSection } from "./components/CaseStudiesSection"
import { TestimonialsSection } from "./components/TestimonialsSection"
import { FaqSection } from "./components/FaqSection"
import { CtaBanner } from "./components/CtaBanner"
import { LandingFooter } from "./components/LandingFooter"

export function LandingPage() {
  const [selectedPlatform, setSelectedPlatform] = useState("instagram")

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-brand-surface selection:text-brand relative overflow-x-hidden">
      {/* 1. Floating Capsule Navigation */}
      <LandingNavbar />

      {/* 2. Hero Section with Orbiting Badges & Value Pitch */}
      <main>
        <HeroSection />

        {/* 3. Live Metrics & Delivery Engine Stats Bar */}
        <LiveMetricsBar />

        {/* 4. Interactive Platform Showcase (Goviraa-Style Fanned Cards) */}
        <PlatformShowcase onSelectPlatform={(platId) => setSelectedPlatform(platId)} />

        {/* 5. Services Grid */}
        <ServicesSection />

        {/* 6. 4-Step Timeline Process */}
        <HowItWorksSection />

        {/* 7. Instant Campaign Cost Estimator & Calculator */}
        <CampaignCalculator
          selectedPlatform={selectedPlatform}
          onPlatformChange={(platId) => setSelectedPlatform(platId)}
        />

        {/* 8. Proven Outcomes & Case Studies */}
        <CaseStudiesSection />

        {/* 9. Verified Client Testimonials */}
        <TestimonialsSection />

        {/* 10. Frequently Asked Questions */}
        <FaqSection />

        {/* 11. Conversion Call-To-Action Banner */}
        <CtaBanner />
      </main>

      {/* 12. Modern Rounded Footer */}
      <LandingFooter />
    </div>
  )
}
