import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = "NGN"): string {
  if (currency === "NGN") {
    const formatted = new Intl.NumberFormat("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
    return `₦${formatted}`
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Backend money fields are always integer cents (see CONVENTIONS.md §7) —
// convert before handing a value to formatCurrency.
export function centsToAmount(cents: number): number {
  return cents / 100
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return new Intl.NumberFormat("en-US").format(num)
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...options,
  }).format(new Date(date))
}

export function timeAgo(date: string | Date): string {
  const now = new Date()
  const past = new Date(date)
  const diffMs = now.getTime() - past.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return "just now"
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHour < 24) return `${diffHour}h ago`
  if (diffDay < 7) return `${diffDay}d ago`
  return formatDate(date)
}

export function truncate(str: string, maxLength = 40): string {
  return str.length > maxLength ? `${str.slice(0, maxLength)}…` : str
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    twitter: "#1DA1F2",
    youtube: "#FF0000",
    instagram: "#E1306C",
    tiktok: "#010101",
    telegram: "#2CA5E0",
    custom: "#8450F3",
  }
  return colors[platform.toLowerCase()] ?? "#8450F3"
}

export function detectPlatformFromUrl(url: string): string | null {
  if (!url) return null
  const lower = url.toLowerCase()
  if (lower.includes("twitter.com") || lower.includes("x.com")) return "twitter"
  if (lower.includes("instagram.com") || lower.includes("instagr.am")) return "instagram"
  if (lower.includes("tiktok.com")) return "tiktok"
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "youtube"
  if (lower.includes("facebook.com") || lower.includes("fb.watch") || lower.includes("fb.com")) return "facebook"
  if (lower.includes("telegram.org") || lower.includes("t.me")) return "telegram"
  if (lower.includes("linkedin.com")) return "linkedin"
  if (lower.includes("spotify.com")) return "spotify"
  if (lower.includes("threads.net")) return "threads"
  return null
}

