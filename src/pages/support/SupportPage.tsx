import { useState } from "react"
import { motion } from "framer-motion"
import { MessageCircle, Plus, HelpCircle, ExternalLink, Send, CheckCircle2, ChevronRight, X } from "lucide-react"
import { EmptyState } from "@/components/common/EmptyState"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

const mockTickets = [
  { id: "TICK-101", subject: "Question regarding custom web target URL instructions", status: "open", category: "Campaign Setup", date: "2026-08-04" },
  { id: "TICK-098", subject: "Invoice VAT details update request", status: "closed", category: "Billing", date: "2026-07-20" },
]

export function SupportPage() {
  const [showModal, setShowModal] = useState(false)
  const [tickets, setTickets] = useState(mockTickets)
  const [subject, setSubject] = useState("")
  const [category, setCategory] = useState("Campaign Setup")
  const [message, setMessage] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject || !message) return
    const newTicket = {
      id: `TICK-${Math.floor(100 + Math.random() * 900)}`,
      subject,
      category,
      status: "open",
      date: new Date().toISOString().split("T")[0],
    }
    setTickets([newTicket, ...tickets])
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setShowModal(false)
      setSubject("")
      setMessage("")
    }, 2000)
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
            Submit support tickets, browse technical guides, and contact our 24/7 support team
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
              Explore tutorials on campaign targeting rules, worker verification SLAs, and wallet funding.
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
          <span className="text-xs font-bold text-muted-foreground">{tickets.length} total tickets</span>
        </div>

        {tickets.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="w-8 h-8" />}
            heading="No tickets open"
            subtext="Everything looks good! Create a ticket if you need technical or billing assistance."
          />
        ) : (
          <div className="divide-y divide-border/60">
            {tickets.map((t) => (
              <div key={t.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 hover:bg-muted/30 transition-colors group">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-muted-foreground">{t.id}</span>
                    <Badge className={cn("text-[10px] font-extrabold px-2 py-0.5 border-0 rounded-md capitalize", t.status === "open" ? "bg-info/10 text-info" : "bg-muted text-muted-foreground")}>
                      {t.status}
                    </Badge>
                  </div>
                  <p className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors">{t.subject}</p>
                  <p className="text-xs font-semibold text-muted-foreground">{t.category} · Opened {t.date}</p>
                </div>
                <button
                  type="button"
                  className="flex items-center gap-1 text-xs font-extrabold text-primary hover:underline self-end sm:self-auto"
                >
                  <span>View Thread</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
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
                <p className="text-xs text-muted-foreground">Our support team will respond within 2 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="Campaign Setup">Campaign Setup & Delivery</option>
                    <option value="Billing">Billing & Wallet Top-Ups</option>
                    <option value="Technical">Technical Issue / API</option>
                    <option value="Affiliate">Affiliate Program</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Subject</label>
                  <input
                    type="text"
                    required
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
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide details about your campaign or account..."
                    className="w-full p-3.5 text-xs bg-muted/50 border border-border/80 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:bg-primary/90 transition-all"
                >
                  <Send className="w-4 h-4" /> Submit Support Ticket
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}
