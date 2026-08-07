import { useState, useMemo } from "react"
import { NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import {
  Plus, Search, Megaphone, ExternalLink, Pause, Play, Trash2,
  LayoutGrid, List, Zap, DollarSign, Award, X
} from "lucide-react"
import { mockCampaigns } from "@/lib/mockData"
import { formatCurrency, formatNumber, timeAgo } from "@/lib/utils"
import { CAMPAIGN_STATUS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { EmptyState } from "@/components/common/EmptyState"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { PlatformIcon } from "@/components/common/PlatformIcon"

const TABS = ["All", "Running", "Pending", "Draft", "Completed"] as const
type Tab = (typeof TABS)[number]

export function CampaignListPage() {
  const [activeTab, setActiveTab] = useState<Tab>("All")
  const [search, setSearch] = useState("")
  const [viewMode, setViewMode] = useState<"grid" | "table">("table")
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  const filtered = useMemo(() => {
    return mockCampaigns.filter((c) => {
      const matchesTab = activeTab === "All" || c.status === activeTab.toLowerCase()
      const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.platform.toLowerCase().includes(search.toLowerCase()) ||
        c.category.toLowerCase().includes(search.toLowerCase())
      return matchesTab && matchesSearch
    })
  }, [activeTab, search])

  // Summary Metrics
  const stats = useMemo(() => {
    const totalCount = mockCampaigns.length
    const runningCount = mockCampaigns.filter((c) => c.status === "running" || c.status === "approved").length
    const totalSpend = mockCampaigns.reduce((sum, c) => sum + c.total_budget, 0)
    const avgProgress = totalCount > 0
      ? Math.round(mockCampaigns.reduce((sum, c) => sum + (c.quantity > 0 ? (c.quantity_completed / c.quantity) * 100 : 0), 0) / totalCount)
      : 0
    return { totalCount, runningCount, totalSpend, avgProgress }
  }, [])

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id])
  }

  const allSelected = filtered.length > 0 && selectedIds.length === filtered.length
  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : filtered.map((c) => c.id))
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">Campaign History</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
              {stats.totalCount} Orders
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Monitor, manage, and track all your active and completed marketing campaigns
          </p>
        </div>

        <NavLink
          to="/campaigns/new"
          className="flex items-center gap-2 h-11 px-5 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/25 hover:bg-primary/90 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Campaign
        </NavLink>
      </motion.div>

      {/* Top KPI Summary Cards Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <Megaphone className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Orders</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{stats.totalCount}</p>
          <p className="text-[11px] text-muted-foreground font-semibold">Lifetime campaigns</p>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-warning">
            <Zap className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Active Running</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{stats.runningCount}</p>
          <p className="text-[11px] text-muted-foreground font-semibold">Fulfillment in progress</p>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-success">
            <DollarSign className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Budget</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{formatCurrency(stats.totalSpend)}</p>
          <p className="text-[11px] text-muted-foreground font-semibold">Across all campaigns</p>
        </div>

        <div className="bg-card rounded-2xl sm:rounded-3xl border border-border/80 p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center gap-2 text-accent">
            <Award className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Avg Fulfillment</span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{stats.avgProgress}%</p>
          <p className="text-[11px] text-muted-foreground font-semibold">Overall completion rate</p>
        </div>
      </motion.div>

      {/* Tabs + Search + Toolbar Container */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        {/* Filter Tabs Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-4 sm:px-6 overflow-x-auto">
          <div className="flex items-center gap-1">
            {TABS.map((tab) => {
              const count = tab === "All" ? mockCampaigns.length
                : mockCampaigns.filter((c) => c.status === tab.toLowerCase()).length
              const isActive = activeTab === tab
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-4 text-xs font-extrabold border-b-2 whitespace-nowrap transition-all",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab}
                  <span className={cn(
                    "text-[10px] font-extrabold px-2 py-0.5 rounded-full min-w-[20px] text-center",
                    isActive ? "bg-primary text-white" : "bg-muted text-muted-foreground",
                  )}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* View Mode Toggle Switcher */}
          <div className="hidden sm:flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/40 my-2">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1",
                viewMode === "table" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1",
                viewMode === "grid" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Search & Bulk Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-4 sm:px-6 py-3.5 border-b border-border/60">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campaigns by name, platform, or category..."
              className="w-full h-10 pl-10 pr-9 text-xs bg-muted/50 border border-border/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-background transition-all font-medium"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 bg-muted/80 px-3 py-1.5 rounded-xl">
              <span className="text-xs font-bold text-foreground">{selectedIds.length} selected</span>
              <button className="flex items-center gap-1 h-7 px-2.5 text-[11px] font-bold text-warning bg-warning/10 rounded-lg hover:bg-warning/20 transition-colors">
                <Pause className="w-3 h-3" /> Pause
              </button>
              <button className="flex items-center gap-1 h-7 px-2.5 text-[11px] font-bold text-destructive bg-destructive/10 rounded-lg hover:bg-destructive/20 transition-colors">
                <Trash2 className="w-3 h-3" /> Delete
              </button>
            </div>
          )}
        </div>

        {/* Campaign Content Listing */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Megaphone className="w-7 h-7" />}
            heading="No campaigns found"
            subtext={search ? `No campaigns match "${search}". Try a different keyword.` : "Launch your first campaign to start growing your online presence."}
            action={
              <NavLink to="/campaigns/new" className="flex items-center gap-2 h-9 px-4 rounded-xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20">
                <Plus className="w-4 h-4" /> Create Campaign
              </NavLink>
            }
          />
        ) : (
          <>
            {/* Mobile Cards List (<768px) */}
            <div className="block md:hidden divide-y divide-border/60">
              {filtered.map((campaign) => {
                const status = CAMPAIGN_STATUS[campaign.status] || { label: campaign.status, bg: "bg-muted", color: "text-muted-foreground" }
                const progress = campaign.quantity > 0
                  ? Math.min(100, Math.round((campaign.quantity_completed / campaign.quantity) * 100))
                  : 0

                return (
                  <NavLink
                    key={campaign.id}
                    to={`/campaigns/${campaign.id}`}
                    className="block p-4 space-y-3 hover:bg-muted/30 active:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-brand-surface text-primary flex items-center justify-center shrink-0">
                          <PlatformIcon platform={campaign.platform} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xs font-extrabold text-foreground truncate">{campaign.title}</h3>
                          <p className="text-[10px] font-semibold text-muted-foreground capitalize mt-0.5">
                            {campaign.platform} · {campaign.category}
                          </p>
                        </div>
                      </div>
                      <Badge className={cn("text-[9px] font-black px-2 py-0.5 border-0 rounded-md capitalize shrink-0", status.bg, status.color)}>
                        {status.label}
                      </Badge>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1 bg-muted/30 p-2.5 rounded-xl border border-border/40">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-muted-foreground">Fulfillment</span>
                        <span className="text-foreground">{formatNumber(campaign.quantity_completed)} / {formatNumber(campaign.quantity)} ({progress}%)</span>
                      </div>
                      <Progress value={progress} className="h-1.5 rounded-full" />
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <div>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Budget</span>
                        <p className="font-black text-foreground">{formatCurrency(campaign.total_budget)}</p>
                      </div>
                      <span className="text-xs font-bold text-primary flex items-center gap-1 bg-brand-surface px-2.5 py-1 rounded-lg">
                        Details <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </NavLink>
                )
              })}
            </div>

            {/* Desktop View (>=768px): Grid or Table */}
            <div className="hidden md:block">
              {viewMode === "grid" ? (
                /* Bento Grid Cards View */
                <div className="p-6 grid grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map((campaign) => {
                    const status = CAMPAIGN_STATUS[campaign.status] || { label: campaign.status, bg: "bg-muted", color: "text-muted-foreground" }
                    const progress = campaign.quantity > 0
                      ? Math.min(100, Math.round((campaign.quantity_completed / campaign.quantity) * 100))
                      : 0

                    return (
                      <div
                        key={campaign.id}
                        className="bg-card rounded-2xl border border-border/80 p-5 shadow-xs hover:border-primary/50 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 group"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                <PlatformIcon platform={campaign.platform} className="w-5 h-5" />
                              </div>
                              <div>
                                <Badge className={cn("text-[10px] font-black px-2 py-0.5 border-0 rounded-md capitalize", status.bg, status.color)}>
                                  {status.label}
                                </Badge>
                                <p className="text-[11px] text-muted-foreground capitalize mt-0.5">{campaign.platform}</p>
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold text-muted-foreground">{timeAgo(campaign.created_at)}</span>
                          </div>

                          <div>
                            <h3 className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors leading-snug">
                              {campaign.title}
                            </h3>
                            <p className="text-xs text-muted-foreground mt-0.5">{campaign.category}</p>
                          </div>

                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-muted-foreground">Fulfillment</span>
                              <span className="text-foreground">{formatNumber(campaign.quantity_completed)} / {formatNumber(campaign.quantity)} ({progress}%)</span>
                            </div>
                            <Progress value={progress} className="h-2 rounded-full" />
                          </div>
                        </div>

                        <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Budget</span>
                            <span className="text-sm font-black text-foreground">{formatCurrency(campaign.total_budget)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <NavLink
                              to={`/campaigns/${campaign.id}`}
                              className="h-8 px-3 rounded-xl bg-brand-surface text-primary font-bold text-xs flex items-center gap-1 hover:bg-primary hover:text-white transition-all"
                            >
                              <span>Details</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </NavLink>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                /* Table View */
                <div className="overflow-x-auto">
                  <div className="min-w-[750px]">
                    {/* Table Header */}
                    <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-3 border-b border-border/60 text-[11px] font-black text-muted-foreground uppercase tracking-wider bg-muted/30">
                      <input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded cursor-pointer" />
                      <span>Campaign Name & Category</span>
                      <span className="w-32 text-center">Fulfillment</span>
                      <span className="w-24 text-right">Budget</span>
                      <span className="w-24 text-center">Status</span>
                      <span className="w-20 text-right">Actions</span>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-border/60">
                      {filtered.map((campaign) => {
                        const status = CAMPAIGN_STATUS[campaign.status] || { label: campaign.status, bg: "bg-muted", color: "text-muted-foreground" }
                        const progress = campaign.quantity > 0
                          ? Math.min(100, Math.round((campaign.quantity_completed / campaign.quantity) * 100))
                          : 0
                        const isSelected = selectedIds.includes(campaign.id)

                        return (
                          <div
                            key={campaign.id}
                            className={cn(
                              "grid grid-cols-[auto_1fr_auto_auto_auto_auto] items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors group",
                              isSelected && "bg-brand-surface/70",
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(campaign.id)}
                              className="rounded cursor-pointer"
                            />

                            {/* Campaign info */}
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                <PlatformIcon platform={campaign.platform} className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-extrabold text-foreground truncate">{campaign.title}</p>
                                <p className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                                  {campaign.category} · {timeAgo(campaign.created_at)}
                                </p>
                              </div>
                            </div>

                            {/* Progress */}
                            <div className="w-32">
                              <div className="flex justify-between text-[10px] font-bold text-muted-foreground mb-1">
                                <span>{progress}%</span>
                                <span>{formatNumber(campaign.quantity_completed)}/{formatNumber(campaign.quantity)}</span>
                              </div>
                              <Progress value={progress} className="h-2 rounded-full" />
                            </div>

                            {/* Budget */}
                            <div className="w-24 text-right">
                              <p className="text-xs sm:text-sm font-black text-foreground">{formatCurrency(campaign.total_budget)}</p>
                            </div>

                            {/* Status */}
                            <div className="w-24 flex justify-center">
                              <Badge className={cn("text-[10px] font-extrabold px-2.5 py-0.5 border-0 rounded-md capitalize", status.bg, status.color)}>
                                {status.label}
                              </Badge>
                            </div>

                            {/* Actions */}
                            <div className="w-20 flex items-center justify-end gap-1">
                              {campaign.status === "running" && (
                                <button className="p-1.5 rounded-xl text-muted-foreground hover:text-warning hover:bg-warning/10 transition-colors" title="Pause">
                                  <Pause className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {campaign.status === "paused" && (
                                <button className="p-1.5 rounded-xl text-muted-foreground hover:text-success hover:bg-success/10 transition-colors" title="Resume">
                                  <Play className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <NavLink
                                to={`/campaigns/${campaign.id}`}
                                className="p-1.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-brand-surface transition-colors"
                                title="View Details"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </NavLink>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t border-border/60 text-xs font-semibold text-muted-foreground bg-muted/20">
              <span>Showing 1–{filtered.length} of {mockCampaigns.length} campaigns</span>
              <div className="flex items-center gap-1.5">
                <button className="h-8 px-3 rounded-xl bg-muted text-xs font-bold disabled:opacity-50" disabled>Previous</button>
                <button className="h-8 px-3 rounded-xl bg-primary text-white text-xs font-bold">1</button>
                <button className="h-8 px-3 rounded-xl bg-muted text-xs font-bold disabled:opacity-50" disabled>Next</button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
