import { useState, type ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"

interface PasswordInputProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  required?: boolean
  minLength?: number
  rightSlot?: ReactNode
  hint?: ReactNode
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = "••••••••••••",
  autoComplete,
  required,
  minLength,
  rightSlot,
  hint,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label htmlFor={id} className="text-xs font-bold text-foreground uppercase tracking-wider">
          {label}
        </label>
        {rightSlot}
      </div>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-11 pl-3.5 pr-11 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono transition-all"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {hint}
    </div>
  )
}
