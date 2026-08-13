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
  success: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
  error: <XCircle className="w-5 h-5 text-destructive" />,
  info: <Info className="w-5 h-5 text-primary" />,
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
      className="space-y-6 max-w-4xl mx-auto font-sans"
    >
      {/* Page Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
              <span>Notifications</span>
              <Bell className="w-6 h-6 text-primary" />
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                {unreadCount} New
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Real-time alerts on campaign fulfillment, wallet top-ups, and account updates.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending || unreadCount === 0}
            className="flex items-center gap-1.5 h-10 px-4 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted transition-colors disabled:opacity-40 shadow-xs"
          >
            <CheckCheck className="w-4 h-4 text-primary" /> Mark all read
          </button>
        </div>
      </motion.div>

      {/* Notifications Card Container */}
      <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden space-y-0">
        {/* Filter Pills Header */}
        <div className="flex items-center gap-2 px-5 sm:px-6 py-3.5 border-b border-border bg-muted/20">
          <button
            type="button"
            onClick={() => setFilterAndReset("all")}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors",
              filter === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            All Notifications
          </button>
          <button
            type="button"
            onClick={() => setFilterAndReset("unread")}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors",
              filter === "unread" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Unread Only ({unreadCount})
          </button>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-8 h-8 text-muted-foreground" />}
            heading="You're all caught up!"
            subtext="No notifications found in this view."
          />
        ) : (
          <>
            <div className="divide-y divide-border">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-4 p-4 sm:p-5 transition-colors group",
                    item.is_read ? "bg-card hover:bg-muted/30" : "bg-muted/40 hover:bg-muted/60",
                  )}
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-muted border border-border flex items-center justify-center shrink-0 mt-0.5">
                    {VARIANT_ICON[getNotificationVariant(item.type)]}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">{item.message}</p>
                      <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap shrink-0">{timeAgo(item.created_at)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => !item.is_read && markRead.mutate(item.id)}
                    disabled={item.is_read || markRead.isPending}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0 disabled:cursor-default"
                    title={item.is_read ? "Read" : "Mark as read"}
                  >
                    <Check className={cn("w-4 h-4", item.is_read ? "opacity-30" : "text-primary font-bold")} />
                  </button>
                </div>
              ))}
            </div>

            {meta && typeof meta.last_page === "number" && meta.last_page > 1 && (
              <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-t border-border bg-muted/20">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex items-center gap-1 h-8 px-3 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <span className="text-xs font-medium text-muted-foreground">
                  Page {meta.current_page} of {meta.last_page}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={typeof meta.last_page === "number" && page >= meta.last_page}
                  className="flex items-center gap-1 h-8 px-3 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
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
