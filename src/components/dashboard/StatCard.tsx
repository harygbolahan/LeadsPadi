import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  iconBg?: string
  iconColor?: string
  trend?: { value: number; label: string }
  subtitle?: string
  action?: ReactNode
  className?: string
}

export function StatCard({
  title, value, icon: Icon, iconBg = "bg-brand-surface",
  iconColor = "text-primary", trend, subtitle, action, className,
}: StatCardProps) {
  const trendPositive = trend && trend.value >= 0

  return (
    <div className={cn(
      "bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-md transition-shadow",
      className,
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">{title}</p>
          <p className="text-2xl font-bold text-foreground leading-tight">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 mt-2 text-xs font-medium",
              trendPositive ? "text-success" : "text-destructive",
            )}>
              {trendPositive
                ? <TrendingUp className="w-3 h-3" />
                : <TrendingDown className="w-3 h-3" />
              }
              <span>{trendPositive ? "+" : ""}{trend.value}%</span>
              <span className="text-muted-foreground font-normal">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0", iconBg)}>
          <Icon className={cn("w-5 h-5", iconColor)} />
        </div>
      </div>
      {action && <div className="mt-4 pt-4 border-t border-border">{action}</div>}
    </div>
  )
}
