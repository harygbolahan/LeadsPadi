import { useState } from "react"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts"
import { mockDailyMetrics } from "@/lib/mockData"
import { formatNumber, formatCurrency } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { TrendingUp } from "lucide-react"

const COLORS = {
  engagements: "#6D28D9",
  spend: "#8B5CF6",
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: string
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card/95 backdrop-blur-md border border-border/80 rounded-2xl p-3 shadow-xl text-xs space-y-1.5 min-w-[140px]">
      <p className="text-muted-foreground font-bold border-b border-border/60 pb-1">{label}</p>
      {payload.map((item) => (
        <div key={item.name} className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
            <span className="text-muted-foreground capitalize font-semibold">{item.name}:</span>
          </div>
          <span className="font-extrabold text-foreground">
            {item.name === "spend" ? formatCurrency(item.value) : formatNumber(item.value)}
          </span>
        </div>
      ))}
    </div>
  )
}

export function CampaignPerformanceChart() {
  const [range, setRange] = useState<"7D" | "14D" | "30D">("14D")

  const daysCount = range === "7D" ? 7 : range === "14D" ? 14 : 30
  const filteredMetrics = mockDailyMetrics.slice(-daysCount)

  const data = filteredMetrics.map((d) => ({
    ...d,
    date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }))

  const totalEngagements = filteredMetrics.reduce((sum, d) => sum + d.engagements, 0)
  const totalSpend = filteredMetrics.reduce((sum, d) => sum + d.spend, 0)

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-black text-foreground tracking-tight">Campaign Performance</h3>
            <span className="px-2 py-0.5 rounded-full bg-success/10 text-success text-[9px] sm:text-[10px] font-bold flex items-center gap-1">
              <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Live Metrics
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Engagements & spend breakdown across time</p>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/40 self-start sm:self-auto text-xs">
          {(["7D", "14D", "30D"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                "px-2.5 py-1 font-bold rounded-lg transition-all",
                range === r
                  ? "bg-primary text-white shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Top Stats Summary */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 bg-muted/40 p-3 sm:p-4 rounded-2xl border border-border/60">
        <div>
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" /> Total Engagements
          </span>
          <p className="text-base sm:text-lg font-black text-foreground mt-0.5">{formatNumber(totalEngagements)}</p>
        </div>
        <div>
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS.spend }} /> Total Spend
          </span>
          <p className="text-base sm:text-lg font-black text-foreground mt-0.5">{formatCurrency(totalSpend)}</p>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full">
        <ResponsiveContainer width="100%" height={210}>
          <AreaChart data={data} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorEngagements" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.engagements} stopOpacity={0.25} />
                <stop offset="95%" stopColor={COLORS.engagements} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.spend} stopOpacity={0.25} />
                <stop offset="95%" stopColor={COLORS.spend} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={formatNumber} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="engagements" stroke={COLORS.engagements} strokeWidth={2} fill="url(#colorEngagements)" />
            <Area type="monotone" dataKey="spend" stroke={COLORS.spend} strokeWidth={2} fill="url(#colorSpend)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
