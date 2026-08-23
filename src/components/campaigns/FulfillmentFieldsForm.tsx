import type { CampaignFields } from "@/types/campaign"

interface FulfillmentFieldsFormProps {
  values: CampaignFields
  onChange: (key: keyof CampaignFields, value: string) => void
  disabled?: boolean
  className?: string
}

const inputClass =
  "w-full h-11 px-4 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all disabled:opacity-60"

/**
 * Every campaign type takes this same fixed shape now — a target link
 * (required) plus optional notes — there is no more per-type custom schema.
 */
export function FulfillmentFieldsForm({ values, onChange, disabled, className }: FulfillmentFieldsFormProps) {
  return (
    <div className={className ?? "space-y-4"}>
      <div>
        <label htmlFor="field-link" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
          Target Link
          <span className="text-destructive ml-0.5">*</span>
        </label>
        <input
          id="field-link"
          type="url"
          placeholder="https://…"
          value={values.link ?? ""}
          onChange={(e) => onChange("link", e.target.value)}
          disabled={disabled}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="field-notes" className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
          Notes
          <span className="block text-[10px] font-medium text-muted-foreground normal-case mt-0.5">Optional — any extra instructions.</span>
        </label>
        <textarea
          id="field-notes"
          rows={2}
          value={values.notes ?? ""}
          onChange={(e) => onChange("notes", e.target.value)}
          disabled={disabled}
          className={inputClass.replace("h-11", "h-auto py-2.5 resize-none")}
        />
      </div>
    </div>
  )
}
