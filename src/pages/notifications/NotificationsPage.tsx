import { useState } from "react"
import { motion } from "framer-motion"
import { Bell, Check, CheckCheck, Info, AlertTriangle, CheckCircle2, Megaphone, Wallet } from "lucide-react"
import { mockNotifications } from "@/lib/mockData"
import { timeAgo } from "@/lib/utils"
import { EmptyState } from "@/components/common/EmptyState"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

export function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications)
  const [filter, setFilter] = useState<"all" | "unread">("all")

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.is_read
    return true
  })

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
  }

  const toggleRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: !n.is_read } : n)),
    )
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Notifications</span>
              <Bell className="w-6 h-6 text-primary" />
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-primary text-white text-xs font-black">
                {unreadCount} New
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Real-time alerts on campaign fulfillment, wallet deposits, and system events
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={markAllRead}
            className="flex items-center gap-1.5 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-all"
          >
            <CheckCheck className="w-4 h-4 text-primary" /> Mark all read
          </button>
        </div>
      </motion.div>

      {/* Notifications Card Container */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        {/* Filter Pills Header */}
        <div className="flex items-center gap-2 px-6 py-4 border-b border-border/60 bg-muted/20">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all",
              filter === "all" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            All Notifications ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={cn(
              "px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all",
              filter === "unread" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Unread Only ({unreadCount})
          </button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-8 h-8" />}
            heading="You're all caught up!"
            subtext="No notifications found in this view."
          />
        ) : (
          <div className="divide-y divide-border/60">
            {filtered.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "flex items-start gap-4 p-5 transition-colors group",
                  item.is_read ? "bg-card" : "bg-brand-surface/50 dark:bg-muted/40",
                )}
              >
                <div className="w-10 h-10 rounded-2xl bg-brand-surface flex items-center justify-center flex-shrink-0 text-primary mt-0.5 group-hover:scale-105 transition-transform">
                  {item.type === "success" && <CheckCircle2 className="w-5 h-5 text-success" />}
                  {item.type === "warning" && <AlertTriangle className="w-5 h-5 text-warning" />}
                  {item.type === "info" && <Info className="w-5 h-5 text-info" />}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-extrabold text-foreground">{item.title}</p>
                    <span className="text-[11px] font-semibold text-muted-foreground">{timeAgo(item.created_at)}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{item.message}</p>
                  {item.action_url && (
                    <a href={item.action_url} className="text-xs font-bold text-primary hover:underline inline-block pt-1">
                      View details →
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleRead(item.id)}
                  className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0"
                  title={item.is_read ? "Mark as unread" : "Mark as read"}
                >
                  <Check className={cn("w-4 h-4", item.is_read ? "opacity-30" : "text-primary font-black")} />
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
