import {
  Disc, Cloud, Globe, Link2, Smartphone, ClipboardList, Layers, Play
} from "lucide-react"

// Rich SVG components for platform brand icons
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <defs>
        <radialGradient id="ig-grad-icon" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" stroke="url(#ig-grad-icon)" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4" stroke="url(#ig-grad-icon)" strokeWidth="2.2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="url(#ig-grad-icon)" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#1877F2">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

function TiktokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .591.046.87.136V9.4a6.33 6.33 0 0 0-6.33 6.33A6.33 6.33 0 0 0 10.35 22a6.33 6.33 0 0 0 6.33-6.33V9.16a8.16 8.16 0 0 0 4.91 1.62v-3.5a4.85 4.85 0 0 1-2-.59z" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#FF0000">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

function SnapchatIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#FFFC00" stroke="#000" strokeWidth="1">
      <path d="M12 2.5c-4.4 0-6.9 3.2-6.9 6.8 0 1.2.4 2.5 1.1 3.4-.2.4-.6.6-1.1.8-.4.2-.6.5-.5.8.1.4.6.6 1.4.6.3.3.6.8.8 1.4.1.3 0 .6-.2.8-.7.7-1.7 1.3-2.6 1.8-.4.2-.5.6-.3.9.2.4.7.6 1.4.4.8-.2 1.7-.6 2.4-1.1.4-.3.9-.3 1.3 0 1.1.8 2.5 1.2 3.7 1.2 1.2 0 2.6-.4 3.7-1.2.4-.3.9-.3 1.3 0 .7.5 1.6.9 2.4 1.1.7.2 1.2 0 1.4-.4.2-.3.1-.7-.3-.9-.9-.5-1.9-1.1-2.6-1.8-.2-.2-.3-.5-.2-.8.2-.6.5-1.1.8-1.4.8 0 1.3-.2 1.4-.6.1-.3-.1-.6-.5-.8-.5-.2-.9-.4-1.1-.8.7-.9 1.1-2.2 1.1-3.4 0-3.6-2.5-6.8-6.9-6.8z" />
    </svg>
  )
}

function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#25D366">
      <path d="M17.472 14.382c-.301-.15-1.781-.879-2.057-.98-.276-.1-.477-.15-.678.15-.2.301-.777.98-.953 1.18-.176.2-.351.226-.652.075-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.501-1.786-1.677-2.087-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.176.201-.301.301-.502.1-.2.05-.376-.025-.526-.075-.15-.678-1.634-.929-2.239-.244-.589-.493-.509-.678-.519l-.578-.01c-.2 0-.527.075-.803.376-.276.301-1.054 1.03-1.054 2.511 0 1.481 1.079 2.91 1.23 3.111.15.201 2.123 3.242 5.144 4.547.719.311 1.281.497 1.719.636.723.23 1.381.197 1.901.12.579-.086 1.781-.728 2.032-1.431.251-.703.251-1.305.176-1.431-.076-.126-.276-.201-.577-.351zM12.042 21.666c-1.737 0-3.371-.462-4.81-1.268l-.345-.193-3.578.938.954-3.489-.226-.36A9.637 9.637 0 0 1 2.404 12.04c0-5.32 4.329-9.646 9.645-9.646 2.579 0 5.003 1.004 6.827 2.828 1.824 1.824 2.828 4.248 2.828 6.828 0 5.32-4.328 9.646-9.662 9.646z" />
    </svg>
  )
}

function ThreadsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.186 24C5.464 24 0 18.679 0 12.12 0 5.56 5.464.24 12.186.24c6.643 0 11.893 5.16 11.893 11.88 0 .54-.044 1.08-.13 1.62h-4.325c.044-.36.066-.72.066-1.08 0-4.44-3.37-7.8-7.504-7.8-4.22 0-7.59 3.48-7.59 7.86 0 4.38 3.37 7.86 7.59 7.86 2.48 0 4.67-1.14 5.97-2.94l3.14 2.46C19.34 22.38 16.03 24 12.186 24zm2.14-11.4c0-1.8-1.25-3.06-2.96-3.06-1.71 0-2.96 1.26-2.96 3.06 0 1.8 1.25 3.06 2.96 3.06 1.71 0 2.96-1.26 2.96-3.06z" />
    </svg>
  )
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#0A66C2">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.27a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z" />
    </svg>
  )
}

function SpotifyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#1DB954">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.503 17.309c-.215.353-.674.464-1.027.249-2.813-1.718-6.353-2.107-10.523-1.155-.403.092-.807-.16-.899-.563-.092-.403.16-.807.563-.899 4.568-1.044 8.49-.607 11.637 1.341.353.215.464.674.249 1.027zm1.468-3.26c-.27.44-.848.579-1.288.309-3.22-1.979-8.128-2.55-11.936-1.393-.497.151-1.024-.135-1.175-.632-.151-.497.135-1.024.632-1.175 4.354-1.321 9.774-.682 13.458 1.583.44.27.579.848.309 1.288zm.126-3.41C15.24 8.358 8.877 8.148 5.17 9.274c-.602.183-1.242-.164-1.425-.766-.183-.602.164-1.242.766-1.425 4.256-1.292 11.29-1.054 15.748 1.593.541.321.719 1.026.398 1.567-.321.541-1.026.719-1.562.397z" />
    </svg>
  )
}

function AudiomackIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#FFA200">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" />
    </svg>
  )
}

function BoomplayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#F33F3F">
      <circle cx="12" cy="12" r="10" />
      <polygon points="10,8 16,12 10,16" fill="white" />
    </svg>
  )
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 0 0-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.52 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"
        fill="#24A1DE"
      />
    </svg>
  )
}

interface PlatformIconProps {
  platform: string
  className?: string
}

export function PlatformIcon({ platform, className = "w-4 h-4" }: PlatformIconProps) {
  const p = platform.toLowerCase().trim()
  if (p === "all" || p === "everything") return <Layers className={className} />
  if (p.includes("instagram")) return <InstagramIcon className={className} />
  if (p.includes("facebook")) return <FacebookIcon className={className} />
  if (p.includes("tiktok")) return <TiktokIcon className={className} />
  if (p === "x" || p.includes("twitter") || p.includes("x services")) return <XIcon className={className} />
  if (p.includes("telegram")) return <TelegramIcon className={className} />
  if (p.includes("youtube")) return <YoutubeIcon className={className} />
  if (p.includes("snapchat")) return <SnapchatIcon className={className} />
  if (p.includes("threads")) return <ThreadsIcon className={className} />
  if (p.includes("spotify")) return <SpotifyIcon className={className} />
  if (p.includes("audiomack")) return <AudiomackIcon className={className} />
  if (p.includes("boomplay")) return <BoomplayIcon className={className} />
  if (p.includes("google-play") || p.includes("google play") || p.includes("playstore")) return <Play className={className} fill="#34A853" stroke="#34A853" />
  if (p.includes("soundcloud")) return <Cloud className={className} />
  if (p.includes("linkedin")) return <LinkedinIcon className={className} />
  if (p.includes("whatsapp")) return <WhatsappIcon className={className} />
  if (p.includes("website") || p.includes("traffic") || p.includes("web")) return <Link2 className={className} />
  if (p.includes("app") || p.includes("mobile") || p.includes("android") || p.includes("ios")) return <Smartphone className={className} />
  if (p.includes("survey") || p.includes("review") || p.includes("form")) return <ClipboardList className={className} />
  if (p.includes("music") || p.includes("audio") || p.includes("song")) return <Disc className={className} />
  return <Globe className={className} />
}
