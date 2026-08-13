import { Check } from "lucide-react"
import { useIsMobile } from "@/hooks/useIsMobile"
import { PlatformIcon } from "@/components/common/PlatformIcon"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { centsToAmount, cn, formatCurrency } from "@/lib/utils"
import type { CampaignType } from "@/types/campaign"

interface ServicePickerModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  types: CampaignType[]
  selectedTypeId: string | null
  currency: string | undefined
  onSelect: (type: CampaignType) => void
}

export function ServicePickerModal({ open, onOpenChange, types, selectedTypeId, currency, onSelect }: ServicePickerModalProps) {
  const isMobile = useIsMobile()

  const list = (
    <div className="space-y-1.5 overflow-y-auto max-h-[55vh] pr-0.5">
      {types.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-10">No services match your filters.</p>
      ) : (
        types.map((type) => {
          const isSelected = type.id === selectedTypeId
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => {
                onSelect(type)
                onOpenChange(false)
              }}
              className={cn(
                "w-full flex items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                isSelected ? "border-primary bg-muted/60" : "border-border/70 hover:border-primary/40 hover:bg-muted/40",
              )}
            >
              <div className="w-8 h-8 rounded-lg bg-muted text-primary flex items-center justify-center shrink-0">
                <PlatformIcon platform={type.platform} className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-foreground truncate">{type.display_name}</p>
                <p className="text-[11px] font-semibold text-primary mt-0.5">
                  {formatCurrency(centsToAmount(type.price_per_1000_cents ?? type.default_unit_price_cents * 1000), currency)} / 1000{" "}
                  {type.unit_label}s
                </p>
              </div>
              {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
            </button>
          )
        })
      )}
    </div>
  )

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl bg-card border-t border-border">
          <SheetHeader>
            <SheetTitle className="text-base font-bold">Select a Service</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-4 overflow-y-auto">{list}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl bg-card border border-border">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">Select a Service</DialogTitle>
        </DialogHeader>
        {list}
      </DialogContent>
    </Dialog>
  )
}
