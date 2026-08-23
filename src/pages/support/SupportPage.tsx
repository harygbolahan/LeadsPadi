import { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { MessageCircle, Plus, Send, CheckCircle2, ChevronRight, X, AlertTriangle, ChevronLeft, Paperclip } from "lucide-react"
import { useSupportTickets, useCreateSupportTicket } from "@/hooks/api/useSupportTickets"
import { ApiError } from "@/lib/apiClient"
import { formatDate } from "@/lib/utils"
import { TICKET_STATUS_META, TICKET_PRIORITY_META, type TicketPriority } from "@/types/support"
import { EmptyState } from "@/components/common/EmptyState"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const PER_PAGE = 10

export function SupportPage() {
  const navigate = useNavigate()

  const [page, setPage] = useState(1)
  const { data: page1, isLoading } = useSupportTickets({ page, per_page: PER_PAGE })
  const tickets = page1?.data ?? []
  const meta = page1?.meta

  const createTicket = useCreateSupportTicket()

  const [showModal, setShowModal] = useState(false)
  const [subject, setSubject] = useState("")
  const [priority, setPriority] = useState<TicketPriority>("normal")
  const [body, setBody] = useState("")
  const [attachment, setAttachment] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setFormError("Attachments must be a PNG, JPG, or WEBP image.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Attachments must be 5MB or smaller.")
      return
    }
    setFormError(null)
    setAttachment(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject || (!body && !attachment)) return
    setFormError(null)
    try {
      await createTicket.mutateAsync({ subject, body: body || undefined, priority, attachment: attachment ?? undefined })
      setSubmitted(true)
      setTimeout(() => {
        setSubmitted(false)
        setShowModal(false)
        setSubject("")
        setBody("")
        setPriority("normal")
        setAttachment(null)
        setPage(1)
      }, 1500)
    } catch (err) {
      if (err instanceof ApiError && err.errors?.body?.length) {
        setFormError(err.errors.body[0])
      } else {
        setFormError(err instanceof ApiError ? err.message : "Couldn't submit your ticket. Please try again.")
      }
    }
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-5xl mx-auto font-sans"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <span>Help & Support Center</span>
            <MessageCircle className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Submit support tickets and track responses from our support team.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-colors self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create Ticket
        </button>
      </motion.div>



      {/* Support Tickets Ledger */}
      <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-border">
          <div>
            <h3 className="text-base font-bold text-foreground tracking-tight">Your Support Tickets</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Track open inquiries and support team responses</p>
          </div>
          {meta?.total !== undefined && (
            <span className="text-xs font-semibold text-muted-foreground">{meta.total} total ticket{meta.total === 1 ? "" : "s"}</span>
          )}
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : tickets.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="w-8 h-8 text-muted-foreground" />}
            heading="No tickets open"
            subtext="Everything looks good! Create a ticket if you need technical or billing assistance."
          />
        ) : (
          <>
            <div className="divide-y divide-border">
              {tickets.map((t) => {
                const status = TICKET_STATUS_META[t.status]
                const priorityMeta = TICKET_PRIORITY_META[t.priority]
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => navigate(`/support/${t.id}`)}
                    className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 hover:bg-muted/40 transition-colors group text-left"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={cn("text-[10px] font-semibold px-2 py-0.5 border-0 rounded-md capitalize", status.bg, status.color)}>
                          {status.label}
                        </Badge>
                        <Badge className={cn("text-[10px] font-semibold px-2 py-0.5 border-0 rounded-md capitalize", priorityMeta.bg, priorityMeta.color)}>
                          {priorityMeta.label}
                        </Badge>
                        {t.unread_count > 0 && (
                          <Badge className="text-[10px] font-bold px-2 py-0.5 border-0 rounded-md bg-primary text-primary-foreground">
                            {t.unread_count} new
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate">{t.subject}</p>
                      <p className="text-[11px] font-medium text-muted-foreground">Opened {formatDate(t.created_at)}</p>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-semibold text-primary self-end sm:self-auto shrink-0">
                      <span>View Thread</span>
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </button>
                )
              })}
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

      {/* New Ticket Submission Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-xl relative">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-bold text-foreground">Create Support Ticket</h3>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-5 text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-foreground">Ticket Submitted!</h4>
                <p className="text-xs text-muted-foreground">Our support team will review and respond shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {formError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="ticket-priority" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Priority</label>
                  <select
                    id="ticket-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="w-full h-10 px-3.5 text-xs bg-background border border-input rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ticket-subject" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Subject</label>
                  <input
                    id="ticket-subject"
                    type="text"
                    required
                    minLength={3}
                    maxLength={255}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary of your request..."
                    className="w-full h-10 px-3.5 text-xs bg-background border border-input rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div>
                  <label htmlFor="ticket-body" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Message Details</label>
                  <textarea
                    id="ticket-body"
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Provide details about your campaign or account issue..."
                    className="w-full p-3.5 text-xs bg-background border border-input rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  />
                </div>

                {attachment && (
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs font-medium text-foreground">
                    <Paperclip className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate flex-1">{attachment.name}</span>
                    <button type="button" onClick={() => setAttachment(null)} className="text-muted-foreground hover:text-foreground shrink-0">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="ticket-attachment"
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
                  disabled={createTicket.isPending || !subject || (!body && !attachment)}
                  className="w-full h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-xs flex items-center justify-center gap-2 shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  <Send className="w-4 h-4" /> {createTicket.isPending ? "Submitting..." : "Submit Support Ticket"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}
