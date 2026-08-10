import { useState } from "react"
import { Building2, Copy, Check, AlertTriangle, Landmark } from "lucide-react"
import { useDedicatedAccountBanks, useDedicatedAccounts, useGenerateDedicatedAccount } from "@/hooks/api/useWallet"
import { ApiError } from "@/lib/apiClient"
import { Skeleton } from "@/components/ui/skeleton"

const PROVIDER_CODE = "pocketfi"

const ERROR_MESSAGES: Record<string, string> = {
  MISSING_PROFILE_FIELD: "Add a phone number to your profile before creating a dedicated funding account.",
  DEDICATED_ACCOUNT_UNAVAILABLE: "Dedicated account funding is temporarily unavailable. Please try again shortly.",
  BANK_NOT_AVAILABLE: "That bank is no longer available for dedicated account funding.",
}

export function DedicatedAccountsSection() {
  const banks = useDedicatedAccountBanks(PROVIDER_CODE, true)
  const accounts = useDedicatedAccounts(PROVIDER_CODE, true)
  const generate = useGenerateDedicatedAccount(PROVIDER_CODE)

  const [error, setError] = useState<string | null>(null)
  const [copiedUuid, setCopiedUuid] = useState<string | null>(null)

  const handleCopy = (uuid: string, accountNumber: string) => {
    navigator.clipboard.writeText(accountNumber)
    setCopiedUuid(uuid)
    setTimeout(() => setCopiedUuid(null), 2000)
  }

  const handleGenerate = async (bankCode: string) => {
    setError(null)
    try {
      await generate.mutateAsync(bankCode)
    } catch (err) {
      setError(err instanceof ApiError ? (ERROR_MESSAGES[err.errorCode ?? ""] ?? err.message) : "Couldn't generate that account. Please try again.")
    }
  }

  const isLoading = banks.isLoading || accounts.isLoading
  const pendingBank = generate.isPending ? generate.variables : null
  const ungeneratedBanks = (banks.data ?? []).filter((b) => !b.already_generated)

  // Nothing to show once loaded — pocketfi isn't enabled, or the admin hasn't
  // enabled any banks yet — so the section quietly disappears instead of
  // showing an empty shell.
  if (!isLoading && (banks.data ?? []).length === 0 && (accounts.data ?? []).length === 0) {
    return null
  }

  return (
    <div className="bg-card rounded-3xl border border-border/80 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-border/60">
        <h3 className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
          <Building2 className="w-4 h-4 text-primary" /> Dedicated Accounts
        </h3>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4">
          <Landmark className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Transfer any amount from your bank app to any of these accounts, any time. Your wallet balance updates
            automatically within moments — no need to confirm anything here.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(accounts.data ?? []).map((account) => (
              <div key={account.uuid} className="rounded-2xl border border-border bg-muted/40 p-4 space-y-2.5">
                <p className="text-sm font-bold text-foreground">{account.bank_name}</p>
                <div className="flex items-center gap-2">
                  <p className="text-lg font-black text-primary tracking-wide">{account.account_number}</p>
                  <button
                    type="button"
                    onClick={() => handleCopy(account.uuid, account.account_number)}
                    className="ml-auto flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background border border-border text-[11px] font-bold text-foreground hover:border-primary/40 transition-all"
                  >
                    {copiedUuid === account.uuid ? (
                      <Check className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedUuid === account.uuid ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">{account.account_name}</p>
              </div>
            ))}

            {ungeneratedBanks.map((bank) => (
              <button
                key={bank.code}
                type="button"
                disabled={generate.isPending}
                onClick={() => handleGenerate(bank.code)}
                className="rounded-2xl border-2 border-dashed border-border p-4 flex flex-col items-center justify-center gap-1.5 text-center hover:border-primary/40 transition-all disabled:opacity-50"
              >
                {pendingBank === bank.code ? (
                  <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                ) : (
                  <Building2 className="w-5 h-5 text-muted-foreground" />
                )}
                <p className="text-xs font-bold text-foreground">Generate {bank.label} Account</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
