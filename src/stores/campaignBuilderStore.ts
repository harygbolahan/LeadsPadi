import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { CampaignBuilderPayload } from "@/types"

interface CampaignBuilderState {
  currentStep: number
  draft: CampaignBuilderPayload
  lastSaved?: string
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  updateDraft: (data: Partial<CampaignBuilderPayload>) => void
  resetDraft: () => void
}

const INITIAL_DRAFT: CampaignBuilderPayload = {
  target_countries: [],
  terms_agreed: false,
}

export const useCampaignBuilderStore = create<CampaignBuilderState>()(
  persist(
    (set) => ({
      currentStep: 1,
      draft: INITIAL_DRAFT,
      lastSaved: undefined,

      setStep: (step) => set({ currentStep: step }),
      nextStep: () => set((s) => ({ currentStep: Math.min(s.currentStep + 1, 10) })),
      prevStep: () => set((s) => ({ currentStep: Math.max(s.currentStep - 1, 1) })),
      updateDraft: (data) =>
        set((s) => ({
          draft: { ...s.draft, ...data },
          lastSaved: new Date().toISOString(),
        })),
      resetDraft: () => set({ currentStep: 1, draft: INITIAL_DRAFT, lastSaved: undefined }),
    }),
    { name: "campaignhq-builder" },
  ),
)
