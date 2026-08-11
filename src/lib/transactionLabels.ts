// Overrides for wallet transaction types whose raw name reads misleadingly
// now that campaign budgets debit immediately (no reserve step) — a "release"
// row only ever appears when an admin cancels a campaign or it completes
// under budget, so "Budget Refund" is what actually happened.
const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  release: "Budget Refund",
}

export function transactionTypeLabel(type: string): string {
  if (TRANSACTION_TYPE_LABELS[type]) return TRANSACTION_TYPE_LABELS[type]

  return type
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ")
}
