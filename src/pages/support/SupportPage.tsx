import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { MessageCircle, Plus, HelpCircle, ExternalLink, Send, CheckCircle2, ChevronRight, X, AlertTriangle, ChevronLeft } from "lucide-react"
import { useAuthStore } from "@/stores/authStore"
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
  const organizationId = useAuthStore((state) => state.user?.current_organization_id)

  const [page, setPage] = useState(1)
  const { data: page1, isLoading } = useSupportTickets(organizationId, { page, per_page: PER_PAGE })
  const tickets = page1?.data ?? []
  const meta = page1?.meta

  const createTicket = useCreateSupportTicket(organizationId)

  const [showModal, setShowModal] = useState(false)
  const [subject, setSubject] = useState("")
  const [priority, setPriority] = useState<TicketPriority>("normal")
  const [body, setBody] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject || !body) return
    setFormError(null)
    try {
      await createTicket.mutateAsync({ subject, body, priority })
      setSubmitted(true)
      setTimeout(() => {
        setSubmitted(false)
        setShowModal(false)
        setSubject("")
        setBody("")
        setPriority("normal")
        setPage(1)
      }, 1500)
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't submit your ticket. Please try again.")
    }
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-5xl mx-auto"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Help & Support Center</span>
            <MessageCircle className="w-6 h-6 text-primary" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Submit support tickets and track responses from our team
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-white font-bold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Ticket
        </button>
      </motion.div>

      {/* Knowledge Base Banner */}
      <motion.div variants={staggerItem} className="bg-brand-surface rounded-3xl border border-brand-light p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center flex-shrink-0">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-foreground text-base sm:text-lg">Check Knowledge Base & FAQs</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Explore tutorials on campaign targeting rules, SLA verification, and wallet funding.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 h-10 px-5 rounded-xl bg-card border border-border text-primary font-extrabold text-xs hover:bg-muted transition-all whitespace-nowrap"
        >
          <span>Browse FAQ</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </motion.div>

      {/* Support Tickets Ledger */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden space-y-0">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/60">
          <div>
            <h3 className="text-base font-black text-foreground tracking-tight">Your Support Tickets</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Track your open inquiries and support responses</p>
          </div>
          {meta?.total !== undefined && (
            <span className="text-xs font-bold text-muted-foreground">{meta.total} total tickets</span>
          )}
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        ) : tickets.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="w-8 h-8" />}
            heading="No tickets open"
            subtext="Everything looks good! Create a ticket if you need technical or billing assistance."
          />
        ) : (
          <>
            <div className="divide-y divide-border/60">
              {tickets.map((t) => {
                const status = TICKET_STATUS_META[t.status]
                const priorityMeta = TICKET_PRIORITY_META[t.priority]
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => navigate(`/support/${t.id}`)}
                    className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 hover:bg-muted/30 transition-colors group text-left"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={cn("text-[10px] font-extrabold px-2 py-0.5 border-0 rounded-md capitalize", status.bg, status.color)}>
                          {status.label}
                        </Badge>
                        <Badge className={cn("text-[10px] font-extrabold px-2 py-0.5 border-0 rounded-md capitalize", priorityMeta.bg, priorityMeta.color)}>
                          {priorityMeta.label}
                        </Badge>
                      </div>
                      <p className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors truncate">{t.subject}</p>
                      <p className="text-xs font-semibold text-muted-foreground">Opened {formatDate(t.created_at)}</p>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-extrabold text-primary self-end sm:self-auto shrink-0">
                      <span>View Thread</span>
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </button>
                )
              })}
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

      {/* New Ticket Submission Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl border border-border/80 p-6 sm:p-7 max-w-lg w-full space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-border/60 pb-4">
              <h3 className="text-lg font-black text-foreground">Create Support Ticket</h3>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="bg-success/10 border border-success/30 rounded-2xl p-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-success mx-auto" />
                <h4 className="text-base font-extrabold text-foreground">Ticket Submitted!</h4>
                <p className="text-xs text-muted-foreground">Our support team will respond as soon as possible.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {formError && (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Subject</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={255}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary of your request..."
                    className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Message Details</label>
                  <textarea
                    required
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Provide details about your campaign or account..."
                    className="w-full p-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={createTicket.isPending}
                  className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-60"
                >
                  <Send className="w-4 h-4" /> {createTicket.isPending ? "Submitting…" : "Submit Support Ticket"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}
