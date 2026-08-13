import { PlatformIcon } from "@/components/common/PlatformIcon"
import { cn } from "@/lib/utils"

interface PlatformFilterRowProps {
  platforms: string[]
  active: string
  onChange: (platform: string) => void
  className?: string
}

export function PlatformFilterRow({ platforms, active, onChange, className }: PlatformFilterRowProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {["all", ...platforms].map((platform) => {
        const isActive = active === platform
        return (
          <button
            key={platform}
            type="button"
            onClick={() => onChange(platform)}
            className={cn(
              "flex items-center gap-1.5 rounded-xl border px-3 h-9 text-xs font-semibold capitalize transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
            )}
          >
            <PlatformIcon platform={platform} className="w-3.5 h-3.5" />
            {platform === "all" ? "All" : platform}
          </button>
        )
      })}
    </div>
  )
}
