import { BrowserRouter, Routes, Route } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { TooltipProvider } from "@/components/ui/tooltip"

import { AppLayout } from "@/layouts/AppLayout"
import { DashboardPage } from "@/pages/dashboard/DashboardPage"
import { CampaignListPage } from "@/pages/campaigns/CampaignListPage"
import { CampaignDetailPage } from "@/pages/campaigns/CampaignDetailPage"
import { CampaignBuilderPage } from "@/pages/campaigns/CampaignBuilderPage"
import { WalletPage } from "@/pages/wallet/WalletPage"
import { TransactionsPage } from "@/pages/transactions/TransactionsPage"
import { AnalyticsPage } from "@/pages/analytics/AnalyticsPage"
import { InvoicesPage } from "@/pages/invoices/InvoicesPage"
import { NotificationsPage } from "@/pages/notifications/NotificationsPage"
import { SupportPage } from "@/pages/support/SupportPage"
import { SettingsPage } from "@/pages/settings/SettingsPage"
import { AffiliatePage } from "@/pages/affiliate/AffiliatePage"
import { LoginPage } from "@/pages/auth/LoginPage"
import { RegisterPage } from "@/pages/auth/RegisterPage"

const queryClient = new QueryClient()

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Authenticated Workspace */}
            <Route path="/" element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="campaigns" element={<CampaignListPage />} />
              <Route path="campaigns/new" element={<CampaignBuilderPage />} />
              <Route path="campaigns/:id" element={<CampaignDetailPage />} />
              <Route path="wallet" element={<WalletPage />} />
              <Route path="transactions" element={<TransactionsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="affiliate" element={<AffiliatePage />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="support" element={<SupportPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  )
}

export default App
