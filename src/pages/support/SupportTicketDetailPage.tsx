import { useState } from "react"
import { useParams, useNavigate, NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, Send, AlertTriangle, ShieldCheck, User } from "lucide-react"
import { useSupportTicket, useReplyToTicket } from "@/hooks/api/useSupportTickets"
import { ApiError } from "@/lib/apiClient"
import { formatDate, timeAgo, cn } from "@/lib/utils"
import { TICKET_STATUS_META, TICKET_PRIORITY_META } from "@/types/support"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

export function SupportTicketDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: ticket, isLoading } = useSupportTicket(id)
  const replyToTicket = useReplyToTicket()

  const [reply, setReply] = useState("")
  const [replyError, setReplyError] = useState<string | null>(null)

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reply.trim() || !id) return
    setReplyError(null)
    try {
      const result = await replyToTicket.mutateAsync({ ticketId: id, body: reply })
      setReply("")
      if (result.id !== id) {
        navigate(`/support/${result.id}`, { replace: true })
      }
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "TICKET_CLOSED") {
        setReplyError("This ticket is closed and can't receive further messages. Please create a new ticket.")
      } else {
        setReplyError(err instanceof ApiError ? err.message : "Couldn't send your reply. Please try again.")
      }
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto font-sans">
        <Skeleton className="h-6 w-40 rounded-lg" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-3 font-sans">
        <p className="text-xl font-bold text-foreground">Ticket not found</p>
        <p className="text-xs text-muted-foreground max-w-sm">This ticket doesn't exist or you don't have access to it.</p>
        <NavLink to="/support" className="text-primary text-xs font-semibold hover:underline flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Support
        </NavLink>
      </div>
    )
  }

  const status = TICKET_STATUS_META[ticket.status]
  const priority = TICKET_PRIORITY_META[ticket.priority]
  const isClosed = ticket.status === "closed"

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6 max-w-3xl mx-auto pb-10 font-sans">
      <motion.div variants={staggerItem}>
        <NavLink to="/support" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Support
        </NavLink>
      </motion.div>

      {/* Header */}
      <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={cn("text-[10px] font-semibold px-2.5 py-0.5 border-0 rounded-md capitalize", status.bg, status.color)}>
            {status.label}
          </Badge>
          <Badge className={cn("text-[10px] font-semibold px-2.5 py-0.5 border-0 rounded-md capitalize", priority.bg, priority.color)}>
            {priority.label} priority
          </Badge>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">{ticket.subject}</h1>
        <p className="text-xs text-muted-foreground">
          Opened by {ticket.opened_by.name} on {formatDate(ticket.created_at)}
          {ticket.assigned_to_admin && <> · Assigned to {ticket.assigned_to_admin.name}</>}
        </p>
      </motion.div>

      {/* Message Thread */}
      <motion.div variants={staggerItem} className="space-y-3">
        {ticket.messages.map((message) => {
          const isAdmin = !!message.author_admin
          return (
            <div
              key={message.id}
              className={cn(
                "rounded-2xl border p-4 max-w-[85%] space-y-1.5 shadow-xs",
                isAdmin ? "bg-muted/60 border-border/80 ml-0 mr-auto" : "bg-card border-border ml-auto mr-0",
              )}
            >
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-6 h-6 rounded-md flex items-center justify-center shrink-0",
                  isAdmin ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                )}>
                  {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>
                <span className="text-xs font-bold text-foreground">
                  {isAdmin ? message.author_admin?.name : message.author_user?.name}
                </span>
                <span className="text-[10px] text-muted-foreground font-medium">{timeAgo(message.created_at)}</span>
              </div>
              <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">{message.body}</p>
            </div>
          )
        })}
      </motion.div>

      {/* Reply Form */}
      <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-3">
        {isClosed ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3 text-xs font-semibold text-muted-foreground">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>This ticket is closed. Create a new ticket if you need further help.</span>
          </div>
        ) : (
          <form onSubmit={handleReply} className="space-y-3">
            {replyError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{replyError}</span>
              </div>
            )}
            <textarea
              required
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write a reply..."
              className="w-full p-3.5 text-xs bg-background border border-input rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
            <button
              type="submit"
              disabled={replyToTicket.isPending || !reply.trim()}
              className="flex items-center gap-2 h-10 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
              <Send className="w-4 h-4" /> {replyToTicket.isPending ? "Sending..." : "Send Reply"}
            </button>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
