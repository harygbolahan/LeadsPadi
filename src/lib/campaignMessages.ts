// Shared between CampaignBuilderPage, QuickCampaignCard, and CampaignDetailPage —
// all three can trigger a POST /campaigns/{id}/submit and need to explain the
// same set of submit-time domain exceptions to the user.
export const SUBMIT_ERROR_MESSAGES: Record<string, string> = {
  EMAIL_VERIFICATION_REQUIRED: "Verify your email before launching a campaign.",
  BUDGET_BELOW_MINIMUM: "This campaign's budget is below the platform minimum.",
  BUDGET_ABOVE_MAXIMUM: "This campaign's budget exceeds the platform maximum.",
  ASSET_REQUIRED: "This campaign type requires at least one uploaded asset before it can be submitted.",
  ASSET_REVIEW_PENDING: "One or more assets are still pending or rejected review.",
  WALLET_FROZEN: "Your wallet is frozen — contact support.",
  INSUFFICIENT_WALLET_BALANCE: "Insufficient wallet balance to reserve this campaign's budget. Top up your wallet first.",
}
