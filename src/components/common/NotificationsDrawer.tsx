import { motion, AnimatePresence } from "framer-motion"
import { X, Bell, CheckCircle2, AlertTriangle, Info, Check } from "lucide-react"
import { mockNotifications } from "@/lib/mockData"
import { timeAgo } from "@/lib/utils"
import { useState } from "react"
import { NavLink } from "react-router-dom"

interface NotificationsDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function NotificationsDrawer({ isOpen, onClose }: NotificationsDrawerProps) {
  const [notifications, setNotifications] = useState(mockNotifications)

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Slide Over Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm bg-card h-full z-10 flex flex-col border-l border-border shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border bg-brand-surface/30">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Notifications</h3>
                  <p className="text-[11px] text-muted-foreground">Recent alerts & campaign updates</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {notifications.map((item) => (
                <div key={item.id} className="p-4 flex items-start gap-3 hover:bg-muted/30 transition-colors">
                  <div className="w-8 h-8 rounded-xl bg-brand-surface flex items-center justify-center flex-shrink-0 mt-0.5">
                    {item.type === "success" && <CheckCircle2 className="w-4 h-4 text-success" />}
                    {item.type === "warning" && <AlertTriangle className="w-4 h-4 text-warning" />}
                    {item.type === "info" && <Info className="w-4 h-4 text-info" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.message}</p>
                    <span className="text-[10px] text-muted-foreground mt-1 block">{timeAgo(item.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border flex items-center justify-between bg-muted/30">
              <button
                onClick={markAllRead}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" /> Mark all read
              </button>
              <NavLink
                to="/notifications"
                onClick={onClose}
                className="text-xs font-bold text-foreground hover:underline"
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
