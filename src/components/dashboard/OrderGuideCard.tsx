import { useState } from "react"
import { ListFilter } from "lucide-react"
import { ORDER_GUIDE_STEPS } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function OrderGuideCard() {
  const [activeStep, setActiveStep] = useState<string>("01")

  return (
    <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-7 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-2">
        <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <ListFilter className="w-5 h-5" />
        </div>
        <h3 className="text-base sm:text-lg font-black text-foreground tracking-tight">
          How to order
        </h3>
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
                "p-4 rounded-2xl border transition-all duration-200 cursor-pointer select-none flex items-center gap-3.5",
                isActive
                  ? "border-primary/50 bg-primary/5 ring-1 ring-primary/20 shadow-2xs"
                  : "border-border/60 bg-card hover:border-border hover:bg-muted/40",
              )}
            >
              {/* Step number badge */}
              <div
                className={cn(
                  "w-7 h-7 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs shadow-primary/30"
                    : "bg-muted text-muted-foreground font-semibold",
                )}
              >
                {step.num}
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-xs sm:text-[13px] font-bold leading-snug transition-colors",
                    isActive ? "text-foreground font-extrabold" : "text-muted-foreground",
                  )}
                >
                  {step.title}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
