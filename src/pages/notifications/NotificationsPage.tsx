import { useState } from "react"
import { motion } from "framer-motion"
import { Bell, Check, CheckCheck, Info, AlertTriangle, XCircle, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react"
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useUnreadNotificationCount,
} from "@/hooks/api/useNotifications"
import { getNotificationVariant } from "@/types/notification"
import { timeAgo } from "@/lib/utils"
import { EmptyState } from "@/components/common/EmptyState"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const PER_PAGE = 15

const VARIANT_ICON = {
  success: <CheckCircle2 className="w-5 h-5 text-success" />,
  warning: <AlertTriangle className="w-5 h-5 text-warning" />,
  error: <XCircle className="w-5 h-5 text-destructive" />,
  info: <Info className="w-5 h-5 text-info" />,
}

export function NotificationsPage() {
  const [filter, setFilter] = useState<"all" | "unread">("all")
  const [page, setPage] = useState(1)

  const { data, isLoading } = useNotifications({
    page,
    per_page: PER_PAGE,
    filter: filter === "unread" ? "unread" : undefined,
  })
  const { data: unreadCount = 0 } = useUnreadNotificationCount()
  const notifications = data?.data ?? []
  const meta = data?.meta

  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()

  const setFilterAndReset = (next: "all" | "unread") => {
    setFilter(next)
    setPage(1)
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
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending || unreadCount === 0}
            className="flex items-center gap-1.5 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-bold text-xs hover:bg-muted transition-all disabled:opacity-40"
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
            onClick={() => setFilterAndReset("all")}
            className={cn(
              "px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all",
              filter === "all" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            All Notifications
          </button>
          <button
            type="button"
            onClick={() => setFilterAndReset("unread")}
            className={cn(
              "px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all",
              filter === "unread" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Unread Only ({unreadCount})
          </button>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-2xl" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-8 h-8" />}
            heading="You're all caught up!"
            subtext="No notifications found in this view."
          />
        ) : (
          <>
            <div className="divide-y divide-border/60">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-4 p-5 transition-colors group",
                    item.is_read ? "bg-card" : "bg-brand-surface/50 dark:bg-muted/40",
                  )}
                >
                  <div className="w-10 h-10 rounded-2xl bg-brand-surface flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                    {VARIANT_ICON[getNotificationVariant(item.type)]}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed">{item.message}</p>
                      <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap">{timeAgo(item.created_at)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => !item.is_read && markRead.mutate(item.id)}
                    disabled={item.is_read || markRead.isPending}
                    className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0 disabled:cursor-default"
                    title={item.is_read ? "Read" : "Mark as read"}
                  >
                    <Check className={cn("w-4 h-4", item.is_read ? "opacity-30" : "text-primary font-black")} />
                  </button>
                </div>
              ))}
            </div>

            {meta && typeof meta.last_page === "number" && meta.last_page > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex items-center gap-1 h-9 px-3 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <span className="text-xs font-semibold text-muted-foreground">
                  Page {meta.current_page} of {meta.last_page}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={typeof meta.last_page === "number" && page >= meta.last_page}
                  className="flex items-center gap-1 h-9 px-3 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
