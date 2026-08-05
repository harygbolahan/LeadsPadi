import { useState } from "react"
import { ListOrdered, CheckCircle2, ChevronRight, Sparkles, HelpCircle } from "lucide-react"
import { ORDER_GUIDE_STEPS } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function OrderGuideCard() {
  const [activeStep, setActiveStep] = useState<string>("01")

  return (
    <div className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm space-y-5 h-full flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-surface text-primary flex items-center justify-center flex-shrink-0">
              <ListOrdered className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-foreground tracking-tight">How to order</h3>
              <p className="text-xs text-muted-foreground">Follow these 5 simple steps</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-brand-surface text-primary text-[10px] font-black tracking-wider uppercase">
            5 Steps
          </span>
        </div>

        {/* Steps List */}
        <div className="space-y-3">
          {ORDER_GUIDE_STEPS.map((step) => {
            const isActive = activeStep === step.num
            return (
              <div
                key={step.num}
                onClick={() => setActiveStep(step.num)}
                className={cn(
                  "p-3.5 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden",
                  isActive
                    ? "border-primary/50 bg-brand-surface/70 shadow-xs"
                    : "border-border/60 bg-card hover:border-primary/30 hover:bg-muted/30",
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center flex-shrink-0 transition-all duration-200",
                      isActive
                        ? "bg-primary text-white shadow-xs scale-105"
                        : "bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary",
                    )}
                  >
                    {step.num}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={cn("text-xs font-bold leading-snug", isActive ? "text-primary" : "text-foreground")}>
                        {step.title}
                      </p>
                      <ChevronRight
                        className={cn(
                          "w-3.5 h-3.5 text-muted-foreground transition-transform",
                          isActive && "rotate-90 text-primary",
                        )}
                      />
                    </div>

                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                      {step.desc}
                    </p>

                    {isActive && (
                      <div className="mt-2.5 pt-2 border-t border-primary/20 text-[10px] text-primary font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Ready to proceed to step {step.num}? Click controls on left.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer Info Box */}
      <div className="bg-muted/40 rounded-2xl p-3.5 border border-border/60 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
          <HelpCircle className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-foreground">Need custom volume?</p>
          <p className="text-[11px] text-muted-foreground truncate">Contact enterprise support for API access</p>
        </div>
      </div>
    </div>
  )
}
