import { cn } from "@/lib/utils"
import { BrandMark } from "@/components/common/BrandMark"

interface BrandLogoProps {
  className?: string
  iconOnly?: boolean
  size?: "sm" | "md" | "lg"
}

export function BrandLogo({ className, iconOnly = false, size = "md" }: BrandLogoProps) {
  const markSizes = {
    sm: "h-7 w-7",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  }
  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  }

  return (
    <div className={cn("flex items-center gap-2.5 font-sans select-none tracking-tight", className)}>
      <BrandMark className={cn("shrink-0", markSizes[size])} />

      {!iconOnly && (
        <div className="flex items-baseline">
          <span className={cn("font-black tracking-tight text-foreground transition-colors", textSizes[size])}>
            Leads<span className="text-brand dark:text-brand-lavender">Padi</span>
          </span>
        </div>
      )}
    </div>
  )
}
