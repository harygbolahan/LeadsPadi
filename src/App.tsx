import { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { TooltipProvider } from "@/components/ui/tooltip"

import { AppLayout } from "@/layouts/AppLayout"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { LandingPage } from "@/pages/landing/LandingPage"
import { DashboardPage } from "@/pages/dashboard/DashboardPage"
import { CampaignListPage } from "@/pages/campaigns/CampaignListPage"
import { CampaignDetailPage } from "@/pages/campaigns/CampaignDetailPage"
import { CampaignBuilderPage } from "@/pages/campaigns/CampaignBuilderPage"
import { WalletPage } from "@/pages/wallet/WalletPage"
import { TransactionsPage } from "@/pages/transactions/TransactionsPage"
import { AnalyticsPage } from "@/pages/analytics/AnalyticsPage"
import { NotificationsPage } from "@/pages/notifications/NotificationsPage"
import { SupportPage } from "@/pages/support/SupportPage"
import { SupportTicketDetailPage } from "@/pages/support/SupportTicketDetailPage"
import { SettingsPage } from "@/pages/settings/SettingsPage"
import { AffiliatePage } from "@/pages/affiliate/AffiliatePage"
import { TutorialPage } from "@/pages/tutorials/TutorialPage"
import { LoginPage } from "@/pages/auth/LoginPage"
import { RegisterPage } from "@/pages/auth/RegisterPage"
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage"
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage"
import { VerifyEmailPage } from "@/pages/auth/VerifyEmailPage"
import { useAuthStore } from "@/stores/authStore"

const queryClient = new QueryClient()

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuthStore()
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

export function App() {
  useEffect(() => {
    useAuthStore.getState().initialize()
  }, [])

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Landing Page */}
              <Route path="/" element={<LandingPage />} />

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email/:id/:hash" element={<VerifyEmailPage />} />

              {/* Authenticated Workspace */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/campaigns" element={<CampaignListPage />} />
                <Route path="/campaigns/new" element={<CampaignBuilderPage />} />
                <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
                <Route path="/wallet" element={<WalletPage />} />
                <Route path="/transactions" element={<TransactionsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/affiliate" element={<AffiliatePage />} />
                <Route path="/tutorials" element={<TutorialPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/support/:id" element={<SupportTicketDetailPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              {/* 404 Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App
