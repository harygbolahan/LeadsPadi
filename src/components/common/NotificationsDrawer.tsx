import { motion, AnimatePresence } from "framer-motion"
import { X, Bell, CheckCircle2, AlertTriangle, XCircle, Info, Check } from "lucide-react"
import { useNotifications, useMarkAllNotificationsRead } from "@/hooks/api/useNotifications"
import { getNotificationVariant } from "@/types/notification"
import { timeAgo } from "@/lib/utils"
import { NavLink } from "react-router-dom"

interface NotificationsDrawerProps {
  isOpen: boolean
  onClose: () => void
}

const VARIANT_ICON = {
  success: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
  warning: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
  error: <XCircle className="w-4 h-4 text-destructive" />,
  info: <Info className="w-4 h-4 text-primary" />,
}

export function NotificationsDrawer({ isOpen, onClose }: NotificationsDrawerProps) {
  const { data } = useNotifications({ per_page: 10 }, isOpen)
  const notifications = data?.data ?? []
  const markAllRead = useMarkAllNotificationsRead()

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end font-sans">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Slide Over Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm bg-card h-full z-10 flex flex-col border-l border-border shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Notifications</h3>
                  <p className="text-[11px] text-muted-foreground">Recent alerts & campaign updates</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground">You're all caught up!</div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 flex items-start gap-3 hover:bg-muted/40 transition-colors ${item.is_read ? "" : "bg-muted/30"}`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0 mt-0.5">
                      {VARIANT_ICON[getNotificationVariant(item.type)]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground leading-relaxed font-medium">{item.message}</p>
                      <span className="text-[10px] text-muted-foreground mt-1 block font-semibold">{timeAgo(item.created_at)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border flex items-center justify-between bg-muted/30">
              <button
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" /> Mark all read
              </button>
              <NavLink
                to="/notifications"
                onClick={onClose}
                className="text-xs font-semibold text-foreground hover:underline"
              >
                View all →
              </NavLink>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
