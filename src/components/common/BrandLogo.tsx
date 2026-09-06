import { cn } from "@/lib/utils"

interface BrandLogoProps {
  className?: string
  iconOnly?: boolean
  size?: "sm" | "md" | "lg"
}

export function BrandLogo({ className, iconOnly = false, size = "md" }: BrandLogoProps) {
  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  }

  return (
    <div className={cn("flex items-center gap-2.5 font-sans select-none tracking-tight", className)}>
     

      {!iconOnly && (
        <div className="flex items-baseline">
          <span className={cn("font-black tracking-tight text-foreground transition-colors", textSizes[size])}>
            CampaignHQ
          </span>
        </div>
      )}
    </div>
  )
}
