import type { CampaignFieldsSchema } from "@/types/campaign"
import { cn } from "@/lib/utils"

interface DynamicFieldsFormProps {
  schema: CampaignFieldsSchema
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
  disabled?: boolean
  className?: string
}

const inputClass =
  "w-full h-11 px-4 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-medium transition-all disabled:opacity-60"

function fieldLabel(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
}

export function DynamicFieldsForm({ schema, values, onChange, disabled, className }: DynamicFieldsFormProps) {
  const properties = Object.entries(schema.properties ?? {})
  const required = new Set(schema.required ?? [])

  if (properties.length === 0) return null

  return (
    <div className={cn("space-y-4", className)}>
      {properties.map(([key, field]) => {
        const isRequired = required.has(key)
        const value = values[key]
        const label = (
          <label htmlFor={`field-${key}`} className="text-xs font-bold text-foreground mb-1.5 block uppercase tracking-wider">
            {fieldLabel(key)}
            {isRequired && <span className="text-destructive ml-0.5">*</span>}
            {field.description && (
              <span className="block text-[10px] font-medium text-muted-foreground normal-case mt-0.5">{field.description}</span>
            )}
          </label>
        )

        if (field.enum && field.enum.length > 0) {
          return (
            <div key={key}>
              {label}
              <select
                id={`field-${key}`}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => onChange(key, e.target.value)}
                disabled={disabled}
                className={inputClass}
              >
                <option value="" disabled>
                  Select {fieldLabel(key)}
                </option>
                {field.enum.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )
        }

        if (field.type === "boolean") {
          return (
            <label key={key} className="flex items-center gap-2.5 cursor-pointer p-1">
              <input
                id={`field-${key}`}
                type="checkbox"
                checked={value === true}
                onChange={(e) => onChange(key, e.target.checked)}
                disabled={disabled}
                className="w-4 h-4 rounded accent-primary cursor-pointer"
              />
              <span className="text-xs font-bold text-foreground">
                {fieldLabel(key)}
                {isRequired && <span className="text-destructive ml-0.5">*</span>}
              </span>
            </label>
          )
        }

        if (field.type === "integer" || field.type === "number") {
          return (
            <div key={key}>
              {label}
              <input
                id={`field-${key}`}
                type="number"
                step={field.type === "integer" ? 1 : "any"}
                min={field.minimum}
                max={field.maximum}
                value={typeof value === "number" ? value : ""}
                onChange={(e) => onChange(key, e.target.value === "" ? undefined : Number(e.target.value))}
                disabled={disabled}
                className={inputClass}
              />
            </div>
          )
        }

        // "string" and "url" both render as text/url inputs
        return (
          <div key={key}>
            {label}
            <input
              id={`field-${key}`}
              type={field.type === "url" || field.format === "uri" ? "url" : "text"}
              minLength={field.minLength}
              maxLength={field.maxLength}
              pattern={field.pattern}
              value={typeof value === "string" ? value : ""}
              onChange={(e) => onChange(key, e.target.value)}
              disabled={disabled}
              placeholder={field.format === "uri" ? "https://…" : undefined}
              className={inputClass}
            />
          </div>
        )
      })}
    </div>
  )
}
