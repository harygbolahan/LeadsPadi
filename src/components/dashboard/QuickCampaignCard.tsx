import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Check, ShieldCheck, ArrowRight, AlertTriangle, ChevronDown, Wallet, X, Tag, Info } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
import { useCampaignTypes, useCreateCampaign } from "@/hooks/api/useCampaigns"
import { useWallet } from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { cn, centsToAmount, formatCurrency } from "@/lib/utils"
import { QUANTITY_PRESETS, MIN_QUANTITY, MAX_QUANTITY } from "@/lib/constants"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import type { CampaignFields, CampaignType } from "@/types/campaign"

interface PlatformOption {
  id: string
  label: string
  // Normalized platform slugs/names (see normalizePlatformKey) this tab shows.
  // Empty means "everything".
  aliases: string[]
}

const SOCIAL_MEDIA_PLATFORMS: PlatformOption[] = [
  { id: "everything", label: "Everything", aliases: [] },
  { id: "instagram", label: "Instagram", aliases: ["instagram"] },
  { id: "facebook", label: "Facebook", aliases: ["facebook"] },
  { id: "tiktok", label: "Tiktok", aliases: ["tiktok"] },
  { id: "x", label: "X Services", aliases: ["x", "twitter", "xtwitter", "twitterx"] },
  { id: "youtube", label: "YouTube", aliases: ["youtube"] },
  { id: "snapchat", label: "Snapchat", aliases: ["snapchat"] },
  { id: "whatsapp", label: "WhatsApp", aliases: ["whatsapp"] },
  { id: "threads", label: "Threads", aliases: ["threads"] },
  { id: "linkedin", label: "LinkedIn", aliases: ["linkedin"] },
]

const MUSIC_PLATFORMS: PlatformOption[] = [
  { id: "tiktok-sound", label: "Tiktok sound", aliases: ["tiktoksound", "tiktoksounds", "tiktokmusic"] },
  { id: "spotify", label: "Spotify", aliases: ["spotify"] },
  { id: "audiomack", label: "Audiomack", aliases: ["audiomack", "music"] },
  { id: "boomplay", label: "Boomplay", aliases: ["boomplay", "music"] },
]

const APP_REVIEW_PLATFORMS: PlatformOption[] = [
  {
    id: "app-reviews",
    label: "App Reviews",
    aliases: ["app", "mobileapp", "appreview", "appreviews", "playstore", "googleplay", "appstore", "applestore", "ios", "android"],
  },
  { id: "google-play", label: "Google Play", aliases: ["googleplay", "googleplaystore", "playstore", "android"] },
  { id: "app-store", label: "App Store", aliases: ["appstore", "applestore", "ios"] },
]

// "TikTok Sound", "tiktok-sound" and "tiktok_sound" all collapse to "tiktoksound"
// so tabs keep working whatever slug/name the admin gave the platform.
function normalizePlatformKey(value?: string | null): string {
  return (value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "")
}

function typesForPlatform(
  campaignTypes: Record<string, CampaignType[]> | undefined,
  platform: PlatformOption,
): CampaignType[] {
  if (!campaignTypes) return []
  const all = Object.values(campaignTypes).flat()
  if (platform.aliases.length === 0) return all
  return all.filter((t) =>
    [t.platform?.slug, t.platform?.name].some((v) => platform.aliases.includes(normalizePlatformKey(v))),
  )
}

// Domains a link is expected to belong to for a given platform. Platforms not
// listed here (website, app, survey, generic music services) accept any URL.
const PLATFORM_LINK_DOMAINS: Record<string, string[]> = {
  instagram: ["instagram.com"],
  tiktok: ["tiktok.com"],
  facebook: ["facebook.com", "fb.com", "fb.watch"],
  telegram: ["t.me", "telegram.me", "telegram.org"],
  whatsapp: ["whatsapp.com", "wa.me"],
  youtube: ["youtube.com", "youtu.be"],
  twitter: ["twitter.com", "x.com"],
  snapchat: ["snapchat.com"],
  threads: ["threads.net", "threads.com"],
  linkedin: ["linkedin.com"],
  spotify: ["spotify.com"],
}

function getLinkDomainsForPlatform(platformName?: string | null): string[] | null {
  if (!platformName) return null
  const p = platformName.toLowerCase()
  const key = Object.keys(PLATFORM_LINK_DOMAINS).find((k) => p.includes(k) || (k === "twitter" && p.includes("x ")) || (k === "twitter" && p === "x"))
  return key ? PLATFORM_LINK_DOMAINS[key] : null
}

// What kind of link each action expects, used to build the helper text under
// the Link field (e.g. "TikTok profile link required for TikTok Follow").
const ACTION_LINK_NOUNS: Record<string, string> = {
  follow: "profile",
  subscribe: "channel",
  join: "channel/group",
  like: "post",
  comment: "post",
  share: "post",
  view: "post or story",
  vote: "poll",
  visit: "website",
  signup: "signup page",
  download: "app store",
  review: "app store listing",
}

export function QuickCampaignCard() {
  const navigate = useNavigate()
  const currency = useAuthStore((state) => state.user?.currency_code)
  const { data: campaignTypes, isLoading: isLoadingTypes } = useCampaignTypes()
  const { data: wallet } = useWallet()
  const createCampaign = useCreateCampaign()

  const [activePlatformId, setActivePlatformId] = useState<string>("everything")
  const [selectedType, setSelectedType] = useState<CampaignType | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false)
  const [serviceDrawerOpen, setServiceDrawerOpen] = useState(false)
  const [categoryDrawerSearch, setCategoryDrawerSearch] = useState("")
  const [serviceDrawerSearch, setServiceDrawerSearch] = useState("")
  const [link, setLink] = useState("")
  // 0 means "not entered yet" - the input shows its placeholder instead of a number
  const [targetUnits, setTargetUnits] = useState<number>(0)
  const [unitPriceCents, setUnitPriceCents] = useState<number>(0)
  const [searchFilter, setSearchFilter] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ id: string; name: string; draftReason?: string; launching?: boolean } | null>(null)
  const [highlightTypeSection, setHighlightTypeSection] = useState(false)

  const serviceSectionRef = useRef<HTMLDivElement | null>(null)
  const pendingTimersRef = useRef<number[]>([])

  useEffect(() => {
    return () => {
      pendingTimersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const currentPlatform = useMemo(() => {
    const allPlatforms = [...SOCIAL_MEDIA_PLATFORMS, ...MUSIC_PLATFORMS, ...APP_REVIEW_PLATFORMS]
    return allPlatforms.find((p) => p.id === activePlatformId) ?? SOCIAL_MEDIA_PLATFORMS[0]
  }, [activePlatformId])

  // All campaign types, or just those belonging to the selected platform tab
  const availableTypes = useMemo(
    () => typesForPlatform(campaignTypes, currentPlatform),
    [campaignTypes, currentPlatform],
  )

  // Extract distinct categories from available types
  const availableCategories = useMemo(() => {
    const cats = new Set<string>()
    for (const t of availableTypes) {
      const cat = t.category || t.platform?.name
      if (cat) cats.add(cat)
    }
    return Array.from(cats)
  }, [availableTypes])

  // Filter types by search and category
  const servicesForCategory = useMemo(() => {
    let list = availableTypes
    if (selectedCategory) {
      list = list.filter((t) => {
        const cat = t.category || t.platform?.name
        return cat ? cat === selectedCategory : true
      })
    }
    const q = searchFilter.trim().toLowerCase()
    if (q) {
      list = list.filter((t) => {
        const cat = t.category || t.platform?.name
        return t.display_name.toLowerCase().includes(q) || Boolean(cat && cat.toLowerCase().includes(q))
      })
    }
    return list
  }, [availableTypes, selectedCategory, searchFilter])

  // Count services per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const t of availableTypes) {
      const cat = t.category || t.platform?.name
      if (cat) {
        counts[cat] = (counts[cat] ?? 0) + 1
      }
    }
    return counts
  }, [availableTypes])

  // Search filtered categories for category drawer
  const filteredDrawerCategories = useMemo(() => {
    if (!categoryDrawerSearch.trim()) return availableCategories
    const q = categoryDrawerSearch.trim().toLowerCase()
    return availableCategories.filter((c) => c.toLowerCase().includes(q))
  }, [availableCategories, categoryDrawerSearch])

  // Search filtered services for service drawer
  const filteredDrawerServices = useMemo(() => {
    let list = servicesForCategory
    if (serviceDrawerSearch.trim()) {
      const q = serviceDrawerSearch.trim().toLowerCase()
      list = list.filter((t) =>
        t.display_name.toLowerCase().includes(q) ||
        Boolean(t.description && t.description.toLowerCase().includes(q)) ||
        Boolean(t.unit_label && t.unit_label.toLowerCase().includes(q))
      )
    }
    return list
  }, [servicesForCategory, serviceDrawerSearch])

  const budgetCents = targetUnits * unitPriceCents
  const hasInsufficientFunds = !!wallet && budgetCents > wallet.available_balance_cents

  const linkValid = (() => {
    if (!link.trim()) return false
    try {
      new URL(link.trim())
      return true
    } catch {
      return false
    }
  })()

  // Helper text under the Link field, describing what kind of link is expected
  // for the currently selected service (e.g. "TikTok profile link required for TikTok Follow").
  const linkGuidance = useMemo(() => {
    if (!selectedType) {
      return "Select a service above, then paste the matching profile or post link here."
    }
    const platformLabel = selectedType.platform?.name || "the"
    const noun = ACTION_LINK_NOUNS[selectedType.action] ?? "content"
    return `${platformLabel} ${noun} link required for "${selectedType.display_name}"`
  }, [selectedType])

  // Soft warning when the entered link's domain doesn't match the selected platform.
  const linkDomainWarning = useMemo(() => {
    if (!selectedType || !linkValid) return null
    const domains = getLinkDomainsForPlatform(selectedType.platform?.name)
    if (!domains) return null
    try {
      const hostname = new URL(link.trim()).hostname.replace(/^www\./, "").toLowerCase()
      const matches = domains.some((d) => hostname === d || hostname.endsWith(`.${d}`))
      if (!matches) {
        return `This doesn't look like a ${selectedType.platform?.name} link — double check it matches the selected service.`
      }
    } catch {
      return null
    }
    return null
  }, [selectedType, link, linkValid])

  const quantityValid = targetUnits >= MIN_QUANTITY && targetUnits <= MAX_QUANTITY

  const isFormValid = !!selectedType && quantityValid && linkValid

  const handleSelectPlatform = (platform: PlatformOption) => {
    setActivePlatformId(platform.id)
    setSelectedType(null)
    setError(null)
    setCategoryDrawerOpen(false)
    setServiceDrawerOpen(false)
    setCategoryDrawerSearch("")
    setServiceDrawerSearch("")

    // Figure out how many categories this platform has *before* the memoized
    // values catch up, so we can decide whether to skip straight to the
    // service list (the common case: one category === the platform itself).
    const types = typesForPlatform(campaignTypes, platform)
    const cats = Array.from(new Set(types.map((t) => t.category || t.platform?.name).filter((c): c is string => Boolean(c))))
    setSelectedCategory(cats.length <= 1 ? (cats[0] ?? "") : "")

    pendingTimersRef.current.forEach((id) => window.clearTimeout(id))
    pendingTimersRef.current = []

    requestAnimationFrame(() => {
      serviceSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    })
    setHighlightTypeSection(true)
    const highlightTimer = window.setTimeout(() => setHighlightTypeSection(false), 1600)
    const openTimer = window.setTimeout(() => {
      if (cats.length <= 1) {
        setServiceDrawerOpen(true)
      } else {
        setCategoryDrawerOpen(true)
      }
    }, 450)

    pendingTimersRef.current = [highlightTimer, openTimer]
  }

  const handleSelectService = (type: CampaignType) => {
    setSelectedType(type)
    setUnitPriceCents(type.default_unit_price_cents)
    setError(null)
  }

  const handleSelectCategoryFromDrawer = (cat: string) => {
    setSelectedCategory(cat)
    setSelectedType(null)
    setCategoryDrawerOpen(false)
    setCategoryDrawerSearch("")
    // Seamlessly transition to service selection drawer
    setTimeout(() => {
      setServiceDrawerOpen(true)
    }, 150)
  }

  const handleSelectServiceFromDrawer = (type: CampaignType) => {
    handleSelectService(type)
    setServiceDrawerOpen(false)
    setServiceDrawerSearch("")
  }

  const resetForm = () => {
    setActivePlatformId("everything")
    setSelectedType(null)
    setSelectedCategory("")
    setLink("")
    setTargetUnits(0)
    setUnitPriceCents(0)
    setSearchFilter("")
    setError(null)
    setCategoryDrawerOpen(false)
    setServiceDrawerOpen(false)
    setCategoryDrawerSearch("")
    setServiceDrawerSearch("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedType || !isFormValid) return
    setError(null)

    const fields: CampaignFields = {
      link: link.trim(),
    }

    try {
      // One call: validates, debits the wallet, and pushes to the fulfillment
      // partner. The returned `status` is the outcome.
      const campaign = await createCampaign.mutateAsync({
        campaign_type_id: selectedType.id,
        name: `${selectedType.display_name} - ${targetUnits} units`,
        target_units: targetUnits,
        unit_price_cents: unitPriceCents,
        fields,
      })

      setSuccess({
        id: campaign.id,
        name: campaign.name,
        draftReason:
          campaign.status === "draft"
            ? (campaign.launch_error ?? "Saved as a draft, but couldn't be launched. Open it to try again.")
            : undefined,
        launching: campaign.status === "sync_failed",
      })
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "CAMPAIGN_TYPE_DISABLED") {
        setError("This campaign type was just disabled. Please choose a different service.")
      } else if (err instanceof ApiError && err.errors) {
        setError(Object.values(err.errors).flat()[0] ?? err.message)
      } else if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError("Something went wrong creating the campaign. Please try again.")
      }
    }
  }

  const submitting = createCampaign.isPending

  if (success) {
    return (
      <div className="bg-card rounded-3xl border border-border/80 shadow-xs p-8 sm:p-10 flex flex-col items-center justify-center gap-5 text-center min-h-105">
        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-primary/10 text-primary">
          <Check className="w-8 h-8" />
        </div>
        <div className="space-y-1.5 max-w-md">
          <h3 className="text-xl font-black text-foreground">
            {success.draftReason ? "Campaign Saved" : "Order Successfully Placed!"}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {success.draftReason ? (
              <>
                <span className="font-bold text-foreground">{success.name}</span> was saved: {success.draftReason}
              </>
            ) : success.launching ? (
              <>
                Your order for <span className="font-bold text-foreground">{success.name}</span> is being launched. We'll keep
                retrying automatically, and refund your budget in full if it can't be delivered.
              </>
            ) : (
              <>
                Your order for <span className="font-bold text-foreground">{success.name}</span> is now active and processing.
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/campaigns/${success.id}`)}
            className="bg-primary text-primary-foreground font-bold px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 hover:bg-primary/90 transition-all shadow-xs"
          >
            <ShieldCheck className="w-4 h-4" /> View Campaign <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSuccess(null)
              resetForm()
            }}
            className="px-4 py-2.5 rounded-2xl border border-border text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            Place another order
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-3xl border border-border/80 shadow-xs p-6 sm:p-8 space-y-7">
      {/* Top Header */}
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
          Select Your Platform
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Choose your platform and start growing
        </p>
      </div>

      {/* Search Bar Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Search for a service or platform..."
          className="w-full h-12 pl-11 pr-4 text-xs sm:text-sm bg-muted/40 border border-input rounded-2xl focus:outline-none focus:ring-2 focus:ring-ring font-medium transition-colors placeholder:text-muted-foreground"
        />
      </div>

      {/* Category Section: SOCIAL MEDIA */}
      <div className="space-y-3">
        <p className="text-[11px] font-extrabold text-muted-foreground tracking-wider uppercase">
          Social Media
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-2.5">
          {SOCIAL_MEDIA_PLATFORMS.map((platform) => {
            const isSelected = activePlatformId === platform.id
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => handleSelectPlatform(platform)}
                className={cn(
                  "h-14 sm:h-15 px-3.5 rounded-2xl border flex items-center gap-3 transition-all duration-150 cursor-pointer select-none group text-left",
                  isSelected
                    ? "border-primary bg-primary/8 ring-1 ring-primary text-foreground shadow-2xs"
                    : "border-border/70 bg-card hover:border-primary/40 hover:bg-muted/40 text-muted-foreground hover:text-foreground",
                )}
              >
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                  <PlatformIcon platform={platform.id} className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-[13px] font-bold truncate">
                  {platform.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Category Section: MUSIC PROMOTION */}
      <div className="space-y-3">
        <p className="text-[11px] font-extrabold text-muted-foreground tracking-wider uppercase">
          Music Promotion
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {MUSIC_PLATFORMS.map((platform) => {
            const isSelected = activePlatformId === platform.id
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => handleSelectPlatform(platform)}
                className={cn(
                  "h-14 sm:h-15 px-3.5 rounded-2xl border flex items-center gap-3 transition-all duration-150 cursor-pointer select-none group text-left",
                  isSelected
                    ? "border-primary bg-primary/8 ring-1 ring-primary text-foreground shadow-2xs"
                    : "border-border/70 bg-card hover:border-primary/40 hover:bg-muted/40 text-muted-foreground hover:text-foreground",
                )}
              >
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                  <PlatformIcon platform={platform.id} className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-[13px] font-bold truncate">
                  {platform.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Category Section: APP REVIEWS */}
      <div className="space-y-3">
        <p className="text-[11px] font-extrabold text-muted-foreground tracking-wider uppercase">
          App Reviews
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {APP_REVIEW_PLATFORMS.map((platform) => {
            const isSelected = activePlatformId === platform.id
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => handleSelectPlatform(platform)}
                className={cn(
                  "h-14 sm:h-15 px-3.5 rounded-2xl border flex items-center gap-3 transition-all duration-150 cursor-pointer select-none group text-left",
                  isSelected
                    ? "border-primary bg-primary/8 ring-1 ring-primary text-foreground shadow-2xs"
                    : "border-border/70 bg-card hover:border-primary/40 hover:bg-muted/40 text-muted-foreground hover:text-foreground",
                )}
              >
                <div className="w-6 h-6 flex items-center justify-center shrink-0">
                  <PlatformIcon platform={platform.id} className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-[13px] font-bold truncate">
                  {platform.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs font-bold text-destructive">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Order Form Section */}
      <form onSubmit={handleSubmit} className="space-y-5 pt-2 border-t border-border/60">
        {/* Service Type & Select Service — scrolled to, highlighted, and auto-opened on platform click */}
        <div
          ref={serviceSectionRef}
          className={cn(
            "space-y-5 rounded-3xl transition-all duration-500 -m-2 p-2",
            highlightTypeSection && "ring-2 ring-primary ring-offset-2 ring-offset-card bg-primary/5"
          )}
        >
        {/* Service Type Drawer Trigger */}
        <div className="space-y-1.5">
          <label className="text-xs sm:text-[13px] font-bold text-foreground block">
            Service Type
          </label>
          <button
            type="button"
            onClick={() => setCategoryDrawerOpen(true)}
            className="w-full h-12 px-4 rounded-2xl bg-muted/30 hover:bg-muted/50 border border-input focus:outline-none focus:ring-2 focus:ring-ring flex items-center justify-between transition-colors text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              {selectedCategory ? (
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  <PlatformIcon platform={selectedCategory} className="w-4 h-4" />
                </div>
              ) : (
                <Tag className="w-4 h-4 text-primary shrink-0" />
              )}
              <span className={cn("text-xs sm:text-sm truncate", selectedCategory ? "font-bold text-foreground" : "text-muted-foreground font-medium")}>
                {selectedCategory || "Select a category / service type..."}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-foreground transition-colors" />
          </button>
        </div>

        {/* Select Service Drawer Trigger */}
        <div className="space-y-1.5">
          <label className="text-xs sm:text-[13px] font-bold text-foreground block">
            Select Service
          </label>
          <button
            type="button"
            disabled={isLoadingTypes || servicesForCategory.length === 0}
            onClick={() => setServiceDrawerOpen(true)}
            className={cn(
              "w-full h-12 px-4 rounded-2xl bg-muted/30 border border-input focus:outline-none focus:ring-2 focus:ring-ring flex items-center justify-between transition-colors text-left group",
              (isLoadingTypes || servicesForCategory.length === 0)
                ? "opacity-60 cursor-not-allowed"
                : "hover:bg-muted/50 cursor-pointer"
            )}
          >
            <div className="flex items-center gap-2 min-w-0 pr-2 truncate">
              {selectedType ? (
                <div className="flex items-center gap-2 truncate">
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <PlatformIcon platform={selectedType.platform?.name || selectedCategory} className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-foreground truncate">
                    {selectedType.display_name}
                  </span>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                    {formatCurrency(centsToAmount(selectedType.default_unit_price_cents * 100), currency)} / 100 {selectedType.unit_label}
                  </span>
                </div>
              ) : (
                <span className="text-xs sm:text-sm text-muted-foreground font-medium truncate">
                  {isLoadingTypes
                    ? "Loading services..."
                    : servicesForCategory.length === 0
                    ? availableTypes.length === 0 && currentPlatform.aliases.length > 0
                      ? `No ${currentPlatform.label} services available yet`
                      : "Select a category first"
                    : "Choose a specific service..."}
                </span>
              )}
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-foreground transition-colors" />
          </button>
        </div>
        </div>

        {/* 2-Column Row: Link & Quantity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs sm:text-[13px] font-bold text-foreground block">
              Link
            </label>
            <input
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://..."
              className="w-full h-12 px-4 text-xs sm:text-sm bg-muted/30 border border-input rounded-2xl focus:outline-none focus:ring-2 focus:ring-ring font-medium text-foreground transition-colors placeholder:text-muted-foreground/60"
            />
            {linkDomainWarning ? (
              <p className="flex items-start gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-400 leading-snug">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{linkDomainWarning}</span>
              </p>
            ) : (
              <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground leading-snug">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{linkGuidance}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-[13px] font-bold text-foreground block">
              Quantity
            </label>
            <input
              type="number"
              min={MIN_QUANTITY}
              max={MAX_QUANTITY}
              value={targetUnits || ""}
              onChange={(e) => setTargetUnits(Number(e.target.value))}
              onBlur={() => setTargetUnits((v) => (v ? Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, v)) : 0))}
              placeholder={`Enter quantity (min ${MIN_QUANTITY})`}
              className="w-full h-12 px-4 text-xs sm:text-sm bg-muted/30 border border-input rounded-2xl focus:outline-none focus:ring-2 focus:ring-ring font-bold text-foreground transition-colors placeholder:text-muted-foreground/60"
            />
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[11px] font-bold text-muted-foreground">Min: {MIN_QUANTITY}</span>
              <span className="text-[11px] font-bold text-muted-foreground">Max: {MAX_QUANTITY.toLocaleString()}</span>
            </div>
            {targetUnits > 0 && !quantityValid && (
              <p className="text-[11px] font-bold text-destructive">
                Quantity must be between {MIN_QUANTITY} and {MAX_QUANTITY.toLocaleString()}.
              </p>
            )}
          </div>
        </div>

        {/* Quantity Quick Presets */}
        <div className="flex gap-2">
          {QUANTITY_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTargetUnits(preset)}
              className={cn(
                "flex-1 h-9 text-xs font-bold rounded-xl border transition-all cursor-pointer",
                targetUnits === preset
                  ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                  : "bg-muted/40 border-border/70 text-muted-foreground hover:text-foreground hover:bg-muted",
              )}
            >
              {preset >= 1000 ? `${preset / 1000}K` : preset}
            </button>
          ))}
        </div>

        {/* Insufficient Funds Warning */}
        {hasInsufficientFunds && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs font-bold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span>Your wallet balance is less than this order total.</span>
              <div className="font-medium text-[11px]">
                Budget: <span className="font-bold">{formatCurrency(centsToAmount(budgetCents), currency)}</span> | 
                Balance: <span className="font-bold">{formatCurrency(centsToAmount(wallet?.available_balance_cents ?? 0), currency)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Row: Total Charge & Action Button */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          {/* Total Charge Box */}
          <div className="space-y-1.5 sm:max-w-xs flex-1">
            <label className="text-xs sm:text-[13px] font-bold text-foreground block">
              Total Charge
            </label>
            <div className="h-12 px-4 flex items-center bg-muted/40 border border-input rounded-2xl text-base font-extrabold text-foreground">
              {formatCurrency(centsToAmount(budgetCents), currency)}
            </div>
          </div>

          {/* Action Button */}
          {hasInsufficientFunds ? (
            <button
              type="button"
              onClick={() => navigate("/wallet")}
              className="h-12 px-6 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-md shadow-primary/25 cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
              <span>Fund Wallet</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!isFormValid || submitting}
              className={cn(
                "h-12 px-8 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2.5 transition-all shadow-md shadow-primary/25 cursor-pointer",
                "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-98",
                (!isFormValid || submitting) && "opacity-60 cursor-not-allowed hover:bg-primary",
              )}
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  <span>Processing Order...</span>
                </div>
              ) : (
                <>
                  <span>Execute Order</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>

      {/* ── Category / Service Type Drawer ────────────────── */}
      <AnimatePresence>
        {categoryDrawerOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center font-sans">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCategoryDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Bottom Sheet / Modal Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative w-full sm:max-w-lg max-h-[85vh] sm:max-h-[75vh] bg-card rounded-t-3xl sm:rounded-3xl border border-border shadow-2xl z-10 flex flex-col overflow-hidden"
            >
              {/* Drag Handle on Mobile */}
              <div className="sm:hidden pt-3 pb-1 flex justify-center">
                <div className="w-10 h-1.5 rounded-full bg-muted-foreground/30" />
              </div>

              {/* Drawer Header */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border/80 bg-muted/20">
                <div>
                  <h3 className="text-base font-black text-foreground tracking-tight">
                    Select Service Type
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Choose a category to browse available services
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCategoryDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search inside drawer if categories exist */}
              {availableCategories.length > 3 && (
                <div className="p-3 border-b border-border/60 bg-muted/10">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={categoryDrawerSearch}
                      onChange={(e) => setCategoryDrawerSearch(e.target.value)}
                      placeholder="Filter categories..."
                      className="w-full h-10 pl-9 pr-8 text-xs bg-muted/40 border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium"
                    />
                    {categoryDrawerSearch && (
                      <button
                        type="button"
                        onClick={() => setCategoryDrawerSearch("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Category List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {filteredDrawerCategories.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground">
                    No categories found matching "{categoryDrawerSearch}"
                  </div>
                ) : (
                  filteredDrawerCategories.map((cat) => {
                    const isSelected = selectedCategory === cat
                    const count = categoryCounts[cat] ?? 0
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleSelectCategoryFromDrawer(cat)}
                        className={cn(
                          "w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer group",
                          isSelected
                            ? "bg-primary/10 border-primary ring-1 ring-primary/40 text-foreground"
                            : "bg-muted/20 border-border/70 hover:bg-muted/50 text-foreground"
                        )}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-card border border-border/80 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform p-2">
                            <PlatformIcon platform={cat} className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-foreground truncate">
                              {cat}
                            </p>
                            {count > 0 && (
                              <p className="text-[11px] text-muted-foreground font-normal">
                                {count} {count === 1 ? "service" : "services"} available
                              </p>
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    )
                  })
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Specific Service Drawer ────────────────────────── */}
      <AnimatePresence>
        {serviceDrawerOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center font-sans">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setServiceDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Bottom Sheet / Modal Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative w-full sm:max-w-xl max-h-[85vh] sm:max-h-[75vh] bg-card rounded-t-3xl sm:rounded-3xl border border-border shadow-2xl z-10 flex flex-col overflow-hidden"
            >
              {/* Drag Handle on Mobile */}
              <div className="sm:hidden pt-3 pb-1 flex justify-center">
                <div className="w-10 h-1.5 rounded-full bg-muted-foreground/30" />
              </div>

              {/* Drawer Header */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border/80 bg-muted/20">
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-foreground tracking-tight truncate">
                      Select Service
                    </h3>
                    {selectedCategory && (
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary truncate max-w-37.5">
                        {selectedCategory}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    Pick the exact package or action for your campaign
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setServiceDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search Bar inside Drawer */}
              <div className="p-3 border-b border-border/60 bg-muted/10">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={serviceDrawerSearch}
                    onChange={(e) => setServiceDrawerSearch(e.target.value)}
                    placeholder="Search specific service package..."
                    className="w-full h-10 pl-9 pr-8 text-xs bg-muted/40 border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium"
                  />
                  {serviceDrawerSearch && (
                    <button
                      type="button"
                      onClick={() => setServiceDrawerSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Service List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {filteredDrawerServices.length === 0 ? (
                  <div className="py-10 text-center text-xs text-muted-foreground">
                    {servicesForCategory.length === 0
                      ? "No services available in this category."
                      : `No services found matching "${serviceDrawerSearch}"`}
                  </div>
                ) : (
                  filteredDrawerServices.map((type) => {
                    const isSelected = selectedType?.id === type.id
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => handleSelectServiceFromDrawer(type)}
                        className={cn(
                          "w-full p-4 rounded-2xl border text-left flex items-start justify-between gap-3 transition-all cursor-pointer group",
                          isSelected
                            ? "bg-primary/10 border-primary ring-1 ring-primary/40 text-foreground"
                            : "bg-muted/20 border-border/70 hover:bg-muted/50 text-foreground"
                        )}
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <div className="w-9 h-9 rounded-xl bg-card border border-border/80 flex items-center justify-center shrink-0 shadow-2xs mt-0.5 p-1.5 group-hover:scale-105 transition-transform">
                            <PlatformIcon platform={type.platform?.name || selectedCategory} className="w-5 h-5" />
                          </div>
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                                {type.display_name}
                              </span>
                              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-primary/15 text-primary">
                                {formatCurrency(centsToAmount(type.default_unit_price_cents * 100), currency)} / 100 {type.unit_label}
                              </span>
                            </div>
                            {type.description && (
                              <p className="text-[11px] text-muted-foreground line-clamp-2">
                                {type.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="pt-0.5 shrink-0">
                          {isSelected ? (
                            <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded-full border border-border group-hover:border-primary/50 flex items-center justify-center text-transparent group-hover:text-muted-foreground/30 transition-colors">
                              <div className="w-2 h-2 rounded-full bg-current" />
                            </div>
                          )}
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
