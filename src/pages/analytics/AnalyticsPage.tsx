import { useState } from "react"
import { motion } from "framer-motion"
import {
  TrendingUp, Users, DollarSign, Download, Calendar, BarChart3, PieChart as PieIcon,
  Zap, Check, ArrowUpRight, Target, Sparkles, Layers
} from "lucide-react"
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from "recharts"
import { mockDailyMetrics, mockPlatformBreakdown } from "@/lib/mockData"
import { formatCurrency, formatNumber } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { PlatformIcon } from "@/components/common/PlatformIcon"

const PLATFORM_COLORS: Record<string, string> = {
  Twitter: "#1DA1F2",
  YouTube: "#FF0000",
  Instagram: "#E1306C",
  TikTok: "#111111",
  Telegram: "#2CA5E0",
}

// Custom tooltip component matching CampaignHQ modern design system
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label, mode }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card/95 backdrop-blur-md border border-border p-3 rounded-2xl shadow-xl text-xs space-y-1.5 min-w-[150px]">
        <p className="font-extrabold text-foreground border-b border-border/50 pb-1">{label}</p>
        {payload.map((p: any, idx: number) => (
          <div key={idx} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: p.color || p.fill }} />
              <span className="text-muted-foreground font-semibold capitalize">{p.name || mode}</span>
            </div>
            <span className="font-black text-foreground">
              {p.dataKey === "spend" || mode === "spend"
                ? formatCurrency(p.value)
                : formatNumber(p.value)}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export function AnalyticsPage() {
  const [range, setRange] = useState<"7D" | "30D" | "90D">("30D")
  const [metricMode, setMetricMode] = useState<"engagements" | "spend">("engagements")
  const [isExporting, setIsExporting] = useState(false)
  const [exportNotice, setExportNotice] = useState(false)

  const daysCount = range === "7D" ? 7 : range === "30D" ? 30 : 90
  const filteredMetrics = mockDailyMetrics.slice(-daysCount)

  const totalEngagements = filteredMetrics.reduce((sum, d) => sum + d.engagements, 0)
  const totalSpend = filteredMetrics.reduce((sum, d) => sum + d.spend, 0)
  const avgCPA = totalEngagements > 0 ? totalSpend / totalEngagements : 0
  const totalPlatformSpend = mockPlatformBreakdown.reduce((sum, p) => sum + p.spend, 0)

  const handleExport = () => {
    setIsExporting(true)
    setTimeout(() => {
      setIsExporting(false)
      setExportNotice(true)
      setTimeout(() => setExportNotice(false), 3000)
    }, 800)
  }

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
            Real-time engagement velocity, spend efficiency, and platform distribution breakdown
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          {/* Timeframe selector */}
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
            disabled={isExporting}
            className="flex items-center gap-2 h-9 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted active:scale-98 transition-all shadow-xs"
          >
            {isExporting ? (
              <div className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : exportNotice ? (
              <Check className="w-4 h-4 text-success" />
            ) : (
              <Download className="w-4 h-4 text-primary" />
            )}
            <span>{exportNotice ? "Downloaded!" : isExporting ? "Exporting..." : "Export Report"}</span>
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
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{formatNumber(totalEngagements)}</p>
            <p className="text-[11px] font-bold text-success flex items-center gap-1 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> +18.4% vs prev {range}
            </p>
          </div>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TOTAL SPEND</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{formatCurrency(totalSpend)}</p>
            <p className="text-[11px] font-semibold text-muted-foreground mt-1">
              Budget allocated across {mockPlatformBreakdown.length} platforms
            </p>
          </div>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">AVG COST / ACTION</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">{formatCurrency(avgCPA)}</p>
            <p className="text-[11px] font-bold text-success flex items-center gap-1 mt-1">
              <Sparkles className="w-3.5 h-3.5" /> High spend efficiency
            </p>
          </div>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-2 hover:border-primary/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">FULFILLMENT SLA</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">96.4%</p>
            <p className="text-[11px] font-semibold text-muted-foreground mt-1">
              2.4 hrs avg execution speed
            </p>
          </div>
        </div>
      </motion.div>

      {/* Main Engagement & Spend Velocity Area Chart */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">Campaign Velocity Trend</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Daily verified engagements and spend metrics</p>
          </div>

          {/* Metric mode toggle */}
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
              Spend (₦)
            </button>
          </div>
        </div>

        <div className="w-full min-w-0 overflow-hidden">
          <ResponsiveContainer minWidth={0} width="100%" height={260}>
            <AreaChart data={filteredMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                tickFormatter={(v) => (metricMode === "spend" ? `₦${(v / 1000).toFixed(0)}k` : formatNumber(v))}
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
      </motion.div>

      {/* 2-Column Breakdown Bento Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
        {/* Platform Share Donut with Interactive Legend */}
        <div className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h3 className="text-base font-black text-foreground tracking-tight">Platform Budget Share</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Spend distribution across social networks</p>
            </div>
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <PieIcon className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center min-w-0">
            <div className="sm:col-span-5 flex justify-center min-w-0">
              <ResponsiveContainer minWidth={0} width="100%" height={190}>
                <PieChart>
                  <Pie
                    data={mockPlatformBreakdown}
                    dataKey="spend"
                    nameKey="platform"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={4}
                  >
                    {mockPlatformBreakdown.map((entry) => (
                      <Cell key={entry.platform} fill={PLATFORM_COLORS[entry.platform] ?? "#8B5CF6"} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip mode="spend" />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Platform Legend Table */}
            <div className="sm:col-span-7 space-y-2 text-xs min-w-0">
              {mockPlatformBreakdown.map((p) => {
                const percentage = totalPlatformSpend > 0 ? ((p.spend / totalPlatformSpend) * 100).toFixed(1) : "0.0"
                const color = PLATFORM_COLORS[p.platform] ?? "#8B5CF6"
                return (
                  <div key={p.platform} className="flex items-center justify-between p-2 rounded-xl bg-muted/40 hover:bg-muted/70 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      <div className="flex items-center gap-1.5">
                        <PlatformIcon platform={p.platform} className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="font-bold text-foreground">{p.platform}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground font-semibold">{percentage}%</span>
                      <span className="font-black text-foreground min-w-[70px] text-right">{formatCurrency(p.spend)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Platform Campaigns Bar */}
        <div className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h3 className="text-base font-black text-foreground tracking-tight">Active Campaigns per Platform</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Distribution of live and completed orders</p>
            </div>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          <div className="w-full min-w-0 overflow-hidden">
            <ResponsiveContainer minWidth={0} width="100%" height={210}>
              <BarChart data={mockPlatformBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
                <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip mode="campaigns" />} />
                <Bar dataKey="count" fill="#8B5CF6" radius={[8, 8, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Top Channel ROI Leaderboard Table */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/50">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">Channel Efficiency Leaderboard</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Comparative ROI and execution stats per network</p>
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
                <th className="py-3 px-3 text-center">Active Campaigns</th>
                <th className="py-3 px-3 text-right">Total Budget</th>
                <th className="py-3 px-3 text-right">Fulfillment</th>
                <th className="py-3 px-3 text-right">Efficiency Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {mockPlatformBreakdown.map((p, idx) => {
                const isTop = idx === 0
                return (
                  <tr key={p.platform} className="hover:bg-muted/40 transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-muted shrink-0">
                          <PlatformIcon platform={p.platform} className="w-4 h-4 text-foreground" />
                        </div>
                        <div>
                          <span className="font-extrabold text-foreground text-sm block">{p.platform}</span>
                          <span className="text-[11px] text-muted-foreground font-medium">High Volume</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-foreground">
                      {p.count} {p.count === 1 ? "campaign" : "campaigns"}
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-foreground text-sm">
                      {formatCurrency(p.spend)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-success">
                      {(92 + idx * 1.5).toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <span className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black",
                        isTop ? "bg-emerald-500/10 text-emerald-500" : "bg-primary/10 text-primary"
                      )}>
                        {isTop ? <ArrowUpRight className="w-3 h-3" /> : null}
                        {isTop ? "Top ROI" : "Optimal"}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}
