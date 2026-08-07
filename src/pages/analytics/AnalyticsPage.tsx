import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import {
  TrendingUp, Users, DollarSign, Download, Calendar, BarChart3, PieChart as PieIcon,
  Target, Sparkles, Layers, ArrowUpRight,
} from "lucide-react"
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts"
import { useAuthStore } from "@/stores/authStore"
import { useOrganization } from "@/hooks/api/useOrganization"
import { useOrganizationStats, useCampaigns } from "@/hooks/api/useCampaigns"
import { centsToAmount, formatCurrency, formatNumber } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { EmptyState } from "@/components/common/EmptyState"
import { Skeleton } from "@/components/ui/skeleton"

const PLATFORM_COLORS: Record<string, string> = {
  twitter: "#1DA1F2",
  youtube: "#FF0000",
  instagram: "#E1306C",
  tiktok: "#111111",
  telegram: "#2CA5E0",
  facebook: "#1877F2",
  linkedin: "#0A66C2",
}

function platformColor(platform: string) {
  return PLATFORM_COLORS[platform.toLowerCase()] ?? "#8B5CF6"
}

interface ChartPoint {
  date: string
  engagements: number
  spend: number
}

interface PlatformBreakdown {
  platform: string
  spendCents: number
  count: number
  completedUnits: number
  targetUnits: number
}

interface TooltipPayloadEntry {
  dataKey?: string
  name?: string
  value: number
  color?: string
  fill?: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadEntry[]
  label?: string
  mode: "engagements" | "spend" | "campaigns"
}

function CustomTooltip({ active, payload, label, mode }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card/95 backdrop-blur-md border border-border p-3 rounded-2xl shadow-xl text-xs space-y-1.5 min-w-[150px]">
        <p className="font-extrabold text-foreground border-b border-border/50 pb-1">{label}</p>
        {payload.map((p, idx) => (
          <div key={idx} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: p.color || p.fill }} />
              <span className="text-muted-foreground font-semibold capitalize">{p.name || mode}</span>
            </div>
            <span className="font-black text-foreground">
              {p.dataKey === "spend" || mode === "spend" ? formatCurrency(p.value) : formatNumber(p.value)}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

function isoDate(date: Date) {
  return date.toISOString().split("T")[0]
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n")
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function AnalyticsPage() {
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)
  const { data: organization } = useOrganization(organizationId)
  const currency = organization?.currency_code

  const [range, setRange] = useState<"7D" | "30D" | "90D">("30D")
  const [metricMode, setMetricMode] = useState<"engagements" | "spend">("engagements")

  const { from, to } = useMemo(() => {
    const days = range === "7D" ? 6 : range === "30D" ? 29 : 89
    const now = new Date()
    const start = new Date(now)
    start.setDate(start.getDate() - days)
    return { from: isoDate(start), to: isoDate(now) }
  }, [range])

  const { data: stats, isLoading: statsLoading } = useOrganizationStats(organizationId, from, to)
  const { data: campaignsPage, isLoading: campaignsLoading } = useCampaigns({ per_page: 100 })
  const campaigns = useMemo(() => campaignsPage?.data ?? [], [campaignsPage])

  const chartData: ChartPoint[] = useMemo(() => {
    if (!stats) return []
    const points = stats.series.map((day) => ({
      date: day.date,
      engagements: day.units_completed,
      spend: centsToAmount(day.amount_spent_cents),
    }))
    if ("completed_units" in stats.today) {
      const lastDate = points.at(-1)?.date
      if (lastDate === to) {
        points[points.length - 1] = {
          date: to,
          engagements: points[points.length - 1].engagements + stats.today.completed_units,
          spend: points[points.length - 1].spend + centsToAmount(stats.today.spend_cents),
        }
      } else {
        points.push({
          date: to,
          engagements: stats.today.completed_units,
          spend: centsToAmount(stats.today.spend_cents),
        })
      }
    }
    return points
  }, [stats, to])

  const { totalEngagements, totalSpendCents } = useMemo(() => {
    const engagements = chartData.reduce((sum, d) => sum + d.engagements, 0)
    const spendCents = chartData.reduce((sum, d) => sum + Math.round(d.spend * 100), 0)
    return { totalEngagements: engagements, totalSpendCents: spendCents }
  }, [chartData])

  const avgCostPerActionCents = totalEngagements > 0 ? totalSpendCents / totalEngagements : 0

  const platformBreakdown: PlatformBreakdown[] = useMemo(() => {
    const byPlatform = new Map<string, PlatformBreakdown>()
    for (const campaign of campaigns) {
      const platform = campaign.campaign_type.platform
      const entry = byPlatform.get(platform) ?? {
        platform,
        spendCents: 0,
        count: 0,
        completedUnits: 0,
        targetUnits: 0,
      }
      entry.spendCents += campaign.spent_cents
      entry.count += 1
      entry.completedUnits += campaign.completed_units
      entry.targetUnits += campaign.target_units ?? 0
      byPlatform.set(platform, entry)
    }
    return Array.from(byPlatform.values()).sort((a, b) => b.spendCents - a.spendCents)
  }, [campaigns])

  const totalPlatformSpendCents = platformBreakdown.reduce((sum, p) => sum + p.spendCents, 0)
  const overallCompletionRate = useMemo(() => {
    const totalTarget = campaigns.reduce((sum, c) => sum + (c.target_units ?? 0), 0)
    const totalCompleted = campaigns.reduce((sum, c) => sum + c.completed_units, 0)
    return totalTarget > 0 ? (totalCompleted / totalTarget) * 100 : 0
  }, [campaigns])

  const handleExport = () => {
    const rows: (string | number)[][] = [["date", "units_completed", "amount_spent_cents"]]
    for (const point of chartData) {
      rows.push([point.date, point.engagements, Math.round(point.spend * 100)])
    }
    downloadCsv(`campaignhq-analytics-${from}-to-${to}.csv`, rows)
  }

  const hasCampaigns = campaigns.length > 0

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      {/* Header Bar */}
      <motion.div variants={staggerItem} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Analytics & ROI</span>
            <BarChart3 className="w-6 h-6 text-primary shrink-0" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Engagement velocity, spend efficiency, and platform distribution across your organization
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <div className="flex items-center gap-1 bg-muted/70 p-1 rounded-xl border border-border/60 text-xs">
            {(["7D", "30D", "90D"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={cn(
                  "px-3 py-1.5 font-black rounded-lg transition-all text-xs",
                  range === r ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={chartData.length === 0}
            className="flex items-center gap-2 h-9 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted active:scale-98 transition-all shadow-xs disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Export CSV</span>
          </button>
        </div>
      </motion.div>

      {/* Executive KPI Bento Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TOTAL ENGAGEMENTS</span>
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Users className="w-4 h-4" />
            </div>
          </div>
          {statsLoading ? (
            <Skeleton className="h-8 w-24 rounded-md" />
          ) : (
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{formatNumber(totalEngagements)}</p>
          )}
          <p className="text-[11px] font-semibold text-muted-foreground">Completed units, last {range}</p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TOTAL SPEND</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          {statsLoading ? (
            <Skeleton className="h-8 w-24 rounded-md" />
          ) : (
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              {formatCurrency(centsToAmount(totalSpendCents), currency)}
            </p>
          )}
          <p className="text-[11px] font-semibold text-muted-foreground">
            Across {platformBreakdown.length} {platformBreakdown.length === 1 ? "platform" : "platforms"}
          </p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">AVG COST / ACTION</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <Target className="w-4 h-4" />
            </div>
          </div>
          {statsLoading ? (
            <Skeleton className="h-8 w-24 rounded-md" />
          ) : (
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              {formatCurrency(centsToAmount(avgCostPerActionCents), currency)}
            </p>
          )}
          <p className="text-[11px] font-semibold text-muted-foreground">Spend divided by completions</p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">COMPLETION RATE</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          {campaignsLoading ? (
            <Skeleton className="h-8 w-24 rounded-md" />
          ) : (
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{overallCompletionRate.toFixed(1)}%</p>
          )}
          <p className="text-[11px] font-semibold text-muted-foreground">Completed vs. target units, all campaigns</p>
        </div>
      </motion.div>

      {/* Main Engagement & Spend Velocity Area Chart */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">Campaign Velocity Trend</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Daily engagements and spend from account stats</p>
          </div>

          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/50 self-start sm:self-auto text-xs">
            <button
              type="button"
              onClick={() => setMetricMode("engagements")}
              className={cn(
                "px-3 py-1 font-extrabold rounded-lg transition-all",
                metricMode === "engagements" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Engagements
            </button>
            <button
              type="button"
              onClick={() => setMetricMode("spend")}
              className={cn(
                "px-3 py-1 font-extrabold rounded-lg transition-all",
                metricMode === "spend" ? "bg-emerald-600 text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Spend
            </button>
          </div>
        </div>

        {statsLoading ? (
          <Skeleton className="h-[260px] w-full rounded-2xl" />
        ) : chartData.every((d) => d.engagements === 0 && d.spend === 0) ? (
          <EmptyState
            icon={<TrendingUp className="w-8 h-8" />}
            heading="No activity yet"
            subtext="Once your campaigns start delivering, daily engagement and spend will chart here."
          />
        ) : (
          <div className="w-full min-w-0 overflow-hidden">
            <ResponsiveContainer minWidth={0} width="100%" height={260}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => val.split("-").slice(1).join("/")}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (metricMode === "spend" ? formatCurrency(v, currency) : formatNumber(v))}
                />
                <Tooltip content={<CustomTooltip mode={metricMode} />} />
                {metricMode === "engagements" ? (
                  <Area type="monotone" dataKey="engagements" stroke="#8B5CF6" strokeWidth={2.5} fill="url(#engGrad)" />
                ) : (
                  <Area type="monotone" dataKey="spend" stroke="#10B981" strokeWidth={2.5} fill="url(#spendGrad)" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </motion.div>

      {/* 2-Column Breakdown Bento Grid */}
      {!campaignsLoading && !hasCampaigns ? (
        <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm">
          <EmptyState
            icon={<Layers className="w-8 h-8" />}
            heading="No campaigns yet"
            subtext="Platform breakdown and the channel leaderboard will populate once you launch your first campaign."
          />
        </motion.div>
      ) : (
        <>
          <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
            {/* Platform Share Donut with Interactive Legend */}
            <div className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4 flex flex-col justify-between min-w-0">
              <div className="flex items-center justify-between pb-2">
                <div>
                  <h3 className="text-base font-black text-foreground tracking-tight">Platform Spend Share</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Actual spend distribution across channels</p>
                </div>
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <PieIcon className="w-5 h-5" />
                </div>
              </div>

              {campaignsLoading ? (
                <Skeleton className="h-[190px] w-full rounded-2xl" />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center min-w-0">
                  <div className="sm:col-span-5 flex justify-center min-w-0">
                    <ResponsiveContainer minWidth={0} width="100%" height={190}>
                      <PieChart>
                        <Pie
                          data={platformBreakdown}
                          dataKey="spendCents"
                          nameKey="platform"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={78}
                          paddingAngle={4}
                        >
                          {platformBreakdown.map((entry) => (
                            <Cell key={entry.platform} fill={platformColor(entry.platform)} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip mode="spend" />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="sm:col-span-7 space-y-2 text-xs min-w-0">
                    {platformBreakdown.map((p) => {
                      const percentage = totalPlatformSpendCents > 0 ? ((p.spendCents / totalPlatformSpendCents) * 100).toFixed(1) : "0.0"
                      const color = platformColor(p.platform)
                      return (
                        <div key={p.platform} className="flex items-center justify-between p-2 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                            <div className="flex items-center gap-1.5">
                              <PlatformIcon platform={p.platform} className="w-3.5 h-3.5 text-muted-foreground" />
                              <span className="font-bold text-foreground capitalize">{p.platform}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-muted-foreground font-semibold">{percentage}%</span>
                            <span className="font-black text-foreground min-w-[70px] text-right">
                              {formatCurrency(centsToAmount(p.spendCents), currency)}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Platform Campaigns Bar */}
            <div className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4 flex flex-col justify-between min-w-0">
              <div className="flex items-center justify-between pb-2">
                <div>
                  <h3 className="text-base font-black text-foreground tracking-tight">Campaigns per Platform</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Distribution of your campaigns by channel</p>
                </div>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
                  <Layers className="w-5 h-5" />
                </div>
              </div>

              {campaignsLoading ? (
                <Skeleton className="h-[210px] w-full rounded-2xl" />
              ) : (
                <div className="w-full min-w-0 overflow-hidden">
                  <ResponsiveContainer minWidth={0} width="100%" height={210}>
                    <BarChart data={platformBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
                      <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} className="capitalize" />
                      <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip mode="campaigns" />} />
                      <Bar dataKey="count" name="campaigns" fill="#8B5CF6" radius={[8, 8, 0, 0]} barSize={36} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>

          {/* Channel Leaderboard Table */}
          <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <div>
                <h3 className="text-base font-black text-foreground tracking-tight">Channel Efficiency Leaderboard</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Spend and real completion rate per channel</p>
              </div>
              <span className="text-xs font-extrabold text-primary flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-xl">
                <Calendar className="w-3.5 h-3.5" /> Last {range}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border/60 text-muted-foreground font-extrabold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-3">Platform</th>
                    <th className="py-3 px-3 text-center">Campaigns</th>
                    <th className="py-3 px-3 text-right">Total Spend</th>
                    <th className="py-3 px-3 text-right">Completion Rate</th>
                    <th className="py-3 px-3 text-right">Efficiency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-medium">
                  {platformBreakdown.map((p, idx) => {
                    const isTop = idx === 0
                    const completionRate = p.targetUnits > 0 ? (p.completedUnits / p.targetUnits) * 100 : 0
                    return (
                      <tr key={p.platform} className="hover:bg-muted/40 transition-colors">
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-xl bg-muted shrink-0">
                              <PlatformIcon platform={p.platform} className="w-4 h-4 text-foreground" />
                            </div>
                            <span className="font-extrabold text-foreground text-sm capitalize">{p.platform}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-bold text-foreground">
                          {p.count} {p.count === 1 ? "campaign" : "campaigns"}
                        </td>
                        <td className="py-3.5 px-3 text-right font-black text-foreground text-sm">
                          {formatCurrency(centsToAmount(p.spendCents), currency)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-success">
                          {completionRate.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <span className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black",
                            isTop ? "bg-emerald-500/10 text-emerald-500" : "bg-primary/10 text-primary",
                          )}>
                            {isTop ? <ArrowUpRight className="w-3 h-3" /> : null}
                            {isTop ? "Top Spend" : "Active"}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}
    </motion.div>
  )
}
