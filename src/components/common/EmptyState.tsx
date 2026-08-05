import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface EmptyStateProps {
  icon?: ReactNode
  heading: string
  subtext: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, heading, subtext, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 text-center", className)}>
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-brand-surface flex items-center justify-center mb-5">
          <span className="text-primary">{icon}</span>
        </div>
      )}
      <h3 className="text-base font-semibold text-foreground mb-2">{heading}</h3>
      <p className="text-sm text-muted-foreground max-w-xs leading-relaxed mb-6">{subtext}</p>
      {action}
    </div>
  )
}
