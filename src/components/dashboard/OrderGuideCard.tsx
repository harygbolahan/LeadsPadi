import { useState } from "react"
import { ListOrdered, CheckCircle2, ChevronRight, HelpCircle } from "lucide-react"
import { ORDER_GUIDE_STEPS } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function OrderGuideCard() {
  const [activeStep, setActiveStep] = useState<string>("01")

  return (
    <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-5 h-full flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-muted text-primary flex items-center justify-center flex-shrink-0 font-bold">
              <ListOrdered className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground tracking-tight">How to Order</h3>
              <p className="text-xs text-muted-foreground">Follow these 5 simple steps</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-muted text-muted-foreground text-[10px] font-bold tracking-wider uppercase">
            5 Steps
          </span>
        </div>

        {/* Steps List */}
        <div className="space-y-2.5">
          {ORDER_GUIDE_STEPS.map((step) => {
            const isActive = activeStep === step.num
            return (
              <div
                key={step.num}
                onClick={() => setActiveStep(step.num)}
                className={cn(
                  "p-3 rounded-xl border transition-colors cursor-pointer group relative overflow-hidden",
                  isActive
                    ? "border-primary/60 bg-muted/50"
                    : "border-border/70 bg-card hover:border-primary/40 hover:bg-muted/30",
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center flex-shrink-0 transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground group-hover:text-foreground",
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
                      <div className="mt-2 pt-2 border-t border-primary/20 text-[10px] text-primary font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Step {step.num} selected. Use the builder on the left to proceed.</span>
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
      <div className="bg-muted/50 rounded-xl p-3 border border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
          <HelpCircle className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-foreground">Need custom volume?</p>
          <p className="text-[11px] text-muted-foreground truncate">Contact support for API access and bulk campaign rates</p>
        </div>
      </div>
    </div>
  )
}
