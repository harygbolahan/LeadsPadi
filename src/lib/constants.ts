// ─── Platforms ────────────────────────────────────────────────────────────────
export const PLATFORMS = [
  { id: "all", label: "Everything", iconName: "Sparkles", color: "#6D28D9" },
  { id: "instagram", label: "Instagram", iconName: "Instagram", color: "#E1306C" },
  { id: "facebook", label: "Facebook", iconName: "Facebook", color: "#1877F2" },
  { id: "tiktok", label: "TikTok", iconName: "Music2", color: "#000000" },
  { id: "twitter", label: "X (Twitter)", iconName: "Twitter", color: "#1DA1F2" },
  { id: "telegram", label: "Telegram", iconName: "Send", color: "#2CA5E0" },
  { id: "music", label: "Music Promo", iconName: "Disc", color: "#F59E0B" },
  { id: "youtube", label: "YouTube", iconName: "Youtube", color: "#FF0000" },
  { id: "threads", label: "Threads", iconName: "AtSign", color: "#000000" },
  { id: "spotify", label: "Spotify", iconName: "Radio", color: "#1DB954" },
  { id: "soundcloud", label: "SoundCloud", iconName: "Cloud", color: "#FF5500" },
  { id: "linkedin", label: "LinkedIn", iconName: "Linkedin", color: "#0A66C2" },
] as const

export type PlatformId = (typeof PLATFORMS)[number]["id"]

// ─── Campaign Status ───────────────────────────────────────────────────────────
export const CAMPAIGN_STATUS = {
  draft: { label: "Draft", color: "text-muted-foreground", bg: "bg-muted" },
  pending: { label: "Pending", color: "text-warning", bg: "bg-warning/10" },
  approved: { label: "Approved", color: "text-info", bg: "bg-info/10" },
  running: { label: "Running", color: "text-info", bg: "bg-info/10" },
  paused: { label: "Paused", color: "text-warning", bg: "bg-warning/10" },
  completed: { label: "Completed", color: "text-success", bg: "bg-success/10" },
  rejected: { label: "Rejected", color: "text-destructive", bg: "bg-destructive/10" },
  cancelled: { label: "Cancelled", color: "text-destructive", bg: "bg-destructive/10" },
} as const

export type CampaignStatus = keyof typeof CAMPAIGN_STATUS

// ─── Campaign Categories ───────────────────────────────────────────────────────
export const CATEGORIES: Record<string, string[]> = {
  all: ["Followers", "Likes / Reactions", "Views / Streams", "Comments / Replies", "App Installs / Signups"],
  instagram: ["Followers", "Likes", "Comments", "Story Views", "Reel Views"],
  facebook: ["Page Likes", "Post Reactions", "Group Members", "Video Views", "Comments"],
  tiktok: ["Followers", "Video Views", "Likes", "Shares", "Comments"],
  twitter: ["Followers", "Retweets", "Likes", "Comments", "Video Views"],
  telegram: ["Channel Members", "Post Views", "Reactions", "Group Members"],
  music: ["Track Streams", "Playlist Placement", "Artist Followers", "Album Saves"],
  youtube: ["Subscribers", "Video Views", "Likes", "Comments", "Watchtime"],
  threads: ["Followers", "Likes", "Reposts", "Comments"],
  spotify: ["Monthly Listeners", "Track Streams", "Followers", "Save Hits"],
  soundcloud: ["Plays", "Followers", "Likes", "Reposts"],
  linkedin: ["Connections", "Company Followers", "Post Likes", "Comments"],
}

// ─── Nav Items ─────────────────────────────────────────────────────────────────
export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", path: "/", icon: "LayoutDashboard", exact: true },
  { id: "create", label: "Create Campaign", path: "/campaigns/new", icon: "Plus", accent: true },
  { id: "campaigns", label: "Campaign History", path: "/campaigns", icon: "Megaphone" },
  { id: "wallet", label: "Wallet", path: "/wallet", icon: "Wallet" },
  { id: "transactions", label: "Transactions", path: "/transactions", icon: "ArrowLeftRight" },
  { id: "analytics", label: "Analytics", path: "/analytics", icon: "BarChart3" },
  { id: "affiliate", label: "Affiliate & Earn", path: "/affiliate", icon: "Share2" },
  { id: "invoices", label: "Invoices", path: "/invoices", icon: "Receipt" },
  { id: "notifications", label: "Notifications", path: "/notifications", icon: "Bell" },
  { id: "support", label: "Support Center", path: "/support", icon: "MessageCircle" },
  { id: "settings", label: "User Settings", path: "/settings", icon: "Settings" },
] as const

// ─── Quantity Presets ──────────────────────────────────────────────────────────
export const QUANTITY_PRESETS = [100, 500, 1000, 5000, 10000]

// ─── Platform Fee ──────────────────────────────────────────────────────────────
export const PLATFORM_FEE_PERCENT = 10

// ─── How to Order Steps ───────────────────────────────────────────────────────
export const ORDER_GUIDE_STEPS = [
  { num: "01", title: "Select a platform and category", desc: "Choose from Instagram, TikTok, YouTube, X, or Custom Services." },
  { num: "02", title: "Choose a service that fits your needs", desc: "Select standard, high quality, or targeted speed tiers." },
  { num: "03", title: "Paste the link to your profile or post", desc: "Ensure your profile is public before placing an order." },
  { num: "04", title: "Set the quantity you want", desc: "Use quantity presets or enter any custom count." },
  { num: "05", title: "Hit 'Execute Order' and you're done!", desc: "Funds lock securely in escrow until fulfillment." },
]
