import { useEffect, useRef, useState } from "react"
import { useParams, useNavigate, NavLink } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, Send, AlertTriangle, ShieldCheck, User, Bot, Headset, Paperclip, X, ImageOff } from "lucide-react"
import {
  useSupportTicket,
  useReplyToTicket,
  useEscalateTicket,
  useMarkTicketRead,
  useSupportTicketLiveUpdates,
} from "@/hooks/api/useSupportTickets"
import { ApiError } from "@/lib/apiClient"
import { formatDate, timeAgo, cn } from "@/lib/utils"
import { TICKET_STATUS_META, TICKET_PRIORITY_META } from "@/types/support"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024
const ACCEPTED_ATTACHMENT_TYPES = ["image/png", "image/jpeg", "image/webp"]

export function SupportTicketDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: ticket, isLoading } = useSupportTicket(id)
  const replyToTicket = useReplyToTicket()
  const escalateTicket = useEscalateTicket()
  const markTicketRead = useMarkTicketRead()
  useSupportTicketLiveUpdates(id)

  const [reply, setReply] = useState("")
  const [attachment, setAttachment] = useState<File | null>(null)
  const [replyError, setReplyError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Mark the advertiser's read receipt on mount and whenever the tab regains focus.
  useEffect(() => {
    if (!id) return
    markTicketRead.mutate(id)
    const onFocus = () => markTicketRead.mutate(id)
    window.addEventListener("focus", onFocus)
    return () => window.removeEventListener("focus", onFocus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (!ACCEPTED_ATTACHMENT_TYPES.includes(file.type)) {
      setReplyError("Attachments must be a PNG, JPG, or WEBP image.")
      return
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setReplyError("Attachments must be 5MB or smaller.")
      return
    }
    setReplyError(null)
    setAttachment(file)
  }

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reply.trim() && !attachment) return
    if (!id) return
    setReplyError(null)
    try {
      const result = await replyToTicket.mutateAsync({
        ticketId: id,
        body: reply.trim() || undefined,
        attachment: attachment ?? undefined,
      })
      setReply("")
      setAttachment(null)
      if (result.id !== id) {
        navigate(`/support/${result.id}`, { replace: true })
      }
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "TICKET_CLOSED") {
        setReplyError("This ticket is closed and can't receive further messages. Please create a new ticket.")
      } else if (err instanceof ApiError && err.errors?.body?.length) {
        setReplyError(err.errors.body[0])
      } else {
        setReplyError(err instanceof ApiError ? err.message : "Couldn't send your reply. Please try again.")
      }
    }
  }

  const handleEscalate = async () => {
    if (!id) return
    try {
      await escalateTicket.mutateAsync(id)
    } catch {
      // Escalation failures aren't critical to surface loudly — the button stays
      // available to retry, and the ticket's mode indicator reflects the truth.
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
          {ticket.mode === "bot" && (
            <Badge className="text-[10px] font-semibold px-2.5 py-0.5 border-0 rounded-md bg-info/10 text-info flex items-center gap-1">
              <Bot className="w-3 h-3" /> Assistant is replying
            </Badge>
          )}
          {ticket.mode === "awaiting_human" && (
            <Badge className="text-[10px] font-semibold px-2.5 py-0.5 border-0 rounded-md bg-warning/10 text-warning flex items-center gap-1">
              <Headset className="w-3 h-3" /> Waiting for a human
            </Badge>
          )}
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">{ticket.subject}</h1>
        <p className="text-xs text-muted-foreground">
          Opened by {ticket.opened_by?.name ?? "you"} on {formatDate(ticket.created_at)}
          {ticket.assigned_to_admin && <> · Assigned to {ticket.assigned_to_admin.name}</>}
        </p>

        {ticket.mode === "bot" && !isClosed && (
          <button
            type="button"
            onClick={handleEscalate}
            disabled={escalateTicket.isPending}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-60"
          >
            <Headset className="w-3.5 h-3.5" />
            {escalateTicket.isPending ? "Requesting..." : "Talk to a human"}
          </button>
        )}
      </motion.div>

      {/* Message Thread */}
      <motion.div variants={staggerItem} className="space-y-3">
        {ticket.messages.map((message) => {
          const isAdmin = message.sender_type === "admin"
          const isBot = message.sender_type === "bot"
          const senderName = isBot
            ? "Assistant"
            : isAdmin
              ? message.author_admin?.name
              : message.author_user?.name
          return (
            <div
              key={message.id}
              className={cn(
                "rounded-2xl border p-4 max-w-[85%] space-y-1.5 shadow-xs",
                isAdmin || isBot ? "bg-muted/60 border-border/80 ml-0 mr-auto" : "bg-card border-border ml-auto mr-0",
              )}
            >
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-6 h-6 rounded-md flex items-center justify-center shrink-0",
                  isAdmin || isBot ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                )}>
                  {isBot ? <Bot className="w-3.5 h-3.5" /> : isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>
                <span className="text-xs font-bold text-foreground">{senderName}</span>
                <span className="text-[10px] text-muted-foreground font-medium">{timeAgo(message.created_at)}</span>
              </div>
              {message.body && (
                <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">{message.body}</p>
              )}
              {message.attachment_url && (
                <a
                  href={message.attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block max-w-[220px] rounded-lg overflow-hidden border border-border/60 hover:opacity-90 transition-opacity"
                >
                  {message.attachment_mime_type?.startsWith("image/") ? (
                    <img
                      src={message.attachment_url}
                      alt={message.attachment_original_name ?? "Attachment"}
                      className="w-full h-auto block"
                    />
                  ) : (
                    <span className="flex items-center gap-1.5 p-2 text-[11px] font-medium text-muted-foreground">
                      <ImageOff className="w-3.5 h-3.5 shrink-0" />
                      {message.attachment_original_name ?? "Attachment"}
                    </span>
                  )}
                </a>
              )}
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
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write a reply..."
              className="w-full p-3.5 text-xs bg-background border border-input rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />

            {attachment && (
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs font-medium text-foreground">
                <Paperclip className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate flex-1">{attachment.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="text-muted-foreground hover:text-foreground shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                className="hidden"
                id="reply-attachment"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted transition-colors"
              >
                <Paperclip className="w-3.5 h-3.5" /> Attach image
              </button>
              <button
                type="submit"
                disabled={replyToTicket.isPending || (!reply.trim() && !attachment)}
                className="flex items-center gap-2 h-10 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" /> {replyToTicket.isPending ? "Sending..." : "Send Reply"}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
