import { useState } from "react"
import { motion } from "framer-motion"
import { TrendingUp, Users, DollarSign, Download, Calendar, BarChart3, PieChart as PieIcon } from "lucide-react"
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { mockDailyMetrics, mockPlatformBreakdown } from "@/lib/mockData"
import { formatCurrency, formatNumber } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const PLATFORM_COLORS: Record<string, string> = {
  Twitter: "#1DA1F2",
  YouTube: "#FF0000",
  Instagram: "#E1306C",
  TikTok: "#111111",
  Telegram: "#2CA5E0",
}

export function AnalyticsPage() {
  const [range, setRange] = useState<"7D" | "30D" | "90D">("30D")

  const daysCount = range === "7D" ? 7 : range === "30D" ? 30 : 90
  const filteredMetrics = mockDailyMetrics.slice(-daysCount)

  const totalEngagements = filteredMetrics.reduce((sum, d) => sum + d.engagements, 0)
  const totalSpend = filteredMetrics.reduce((sum, d) => sum + d.spend, 0)

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header Bar */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Analytics & ROI</span>
            <BarChart3 className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Real-time engagement velocity, spend efficiency, and platform distribution breakdown
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Timeframe selector */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/40 text-xs">
            {(["7D", "30D", "90D"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={cn(
                  "px-3 py-1.5 font-extrabold rounded-lg transition-all",
                  range === r ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-all"
          >
            <Download className="w-4 h-4 text-primary" /> Export Report
          </button>
        </div>
      </motion.div>

      {/* KPI Bento Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TOTAL ENGAGEMENTS</span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatNumber(totalEngagements)}</p>
          <p className="text-[11px] font-bold text-success flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +18.4% vs last period
          </p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">TOTAL SPEND</span>
            <DollarSign className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-black text-foreground tracking-tight">{formatCurrency(totalSpend)}</p>
          <p className="text-[11px] font-semibold text-muted-foreground">Avg ₦15.00 / verified action</p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">FULFILLMENT RATE</span>
            <TrendingUp className="w-4 h-4 text-success" />
          </div>
          <p className="text-2xl font-black text-foreground tracking-tight">94.8%</p>
          <p className="text-[11px] font-bold text-success">High execution availability</p>
        </div>

        <div className="bg-card rounded-3xl border border-border/80 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">AVG DELIVERY SLA</span>
            <Calendar className="w-4 h-4 text-warning" />
          </div>
          <p className="text-2xl font-black text-foreground tracking-tight">2.4 hrs</p>
          <p className="text-[11px] font-semibold text-muted-foreground">First 50% fulfillment</p>
        </div>
      </motion.div>

      {/* Main Engagement Velocity Area Chart */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">Engagement Velocity</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Daily verified engagements across campaigns</p>
          </div>
        </div>

        <div className="w-full">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={filteredMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6D28D9" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6D28D9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={formatNumber} />
              <Tooltip />
              <Area type="monotone" dataKey="engagements" stroke="#6D28D9" strokeWidth={2.5} fill="url(#engGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* 2-Column Breakdown Bento Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Share Donut */}
        <div className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h3 className="text-base font-black text-foreground tracking-tight">Platform Budget Share</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Spend distribution across networks</p>
            </div>
            <PieIcon className="w-5 h-5 text-primary" />
          </div>

          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={mockPlatformBreakdown}
                dataKey="spend"
                nameKey="platform"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={4}
              >
                {mockPlatformBreakdown.map((entry) => (
                  <Cell key={entry.platform} fill={PLATFORM_COLORS[entry.platform] ?? "#6D28D9"} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Campaigns Bar */}
        <div className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h3 className="text-base font-black text-foreground tracking-tight">Campaign Count by Platform</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Active campaigns per channel</p>
            </div>
            <BarChart3 className="w-5 h-5 text-primary" />
          </div>

          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={mockPlatformBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} opacity={0.5} />
              <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  )
}
