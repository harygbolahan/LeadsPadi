import { useState } from "react"
import { mockActivity } from "@/lib/mockData"
import { timeAgo } from "@/lib/utils"
import { Zap, CheckCircle, Wallet, Trophy, Plus, Activity as ActivityIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const ICON_MAP: Record<string, typeof Zap> = {
  Zap, CheckCircle, Wallet, Trophy, Plus,
}

export function ActivityTimeline() {
  const [filter, setFilter] = useState<"all" | "wallet" | "campaign">("all")

  const filteredActivity = mockActivity.filter((item) => {
    if (filter === "wallet") return item.icon === "Wallet" || item.message.toLowerCase().includes("fund") || item.message.toLowerCase().includes("escrow")
    if (filter === "campaign") return item.icon === "Zap" || item.icon === "CheckCircle" || item.icon === "Plus"
    return true
  })

  return (
    <div className="bg-card rounded-3xl border border-border/80 shadow-sm p-6 flex flex-col justify-between h-full space-y-5">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Live Activity</span>
              <ActivityIcon className="w-4 h-4 text-primary animate-pulse" />
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Real-time platform logs & alerts</p>
          </div>

          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/40 text-xs">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "px-2 py-0.5 font-bold rounded-lg transition-all",
                filter === "all" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter("wallet")}
              className={cn(
                "px-2 py-0.5 font-bold rounded-lg transition-all",
                filter === "wallet" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Wallet
            </button>
          </div>
        </div>

        {/* Timeline Items */}
        <div className="relative pt-1">
          {/* Vertical Line */}
          <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-border/80 rounded-full" />

          <div className="space-y-5">
            {filteredActivity.map((item) => {
              const Icon = ICON_MAP[item.icon] ?? Zap
              return (
                <div key={item.id} className="flex gap-4 relative group">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 bg-card border border-border/80 shadow-xs z-10 group-hover:scale-110 transition-transform",
                      item.color,
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 pt-0.5 min-w-0">
                    <p className="text-xs font-bold text-foreground leading-snug group-hover:text-primary transition-colors">
                      {item.message}
                    </p>
                    <span className="text-[10px] font-semibold text-muted-foreground inline-block mt-1">
                      {timeAgo(item.time)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
