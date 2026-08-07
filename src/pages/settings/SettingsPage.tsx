import { useState } from "react"
import { motion } from "framer-motion"
import {
  User, Lock, Key, Check, ShieldCheck, Moon, Sun, Copy, Bell, Trash2,
  QrCode, RefreshCw, AlertTriangle, Building, Mail, Sparkles, CheckCircle2,
  Edit3, ChevronRight, Zap, ShieldAlert
} from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter
} from "@/components/ui/sheet"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog"

export function SettingsPage() {
  const { theme, setTheme } = useUIStore()

  // Profile Form State
  const [profile, setProfile] = useState({
    fullName: "Oyekanmi Mubarak Gbolahan",
    email: "mubarak@campaignhq.com",
    businessName: "CampaignHQ Digital Media Enterprise",
    role: "Enterprise Advertiser",
  })

  // Drawer States
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [is2FAOpen, setIs2FAOpen] = useState(false)

  // Modal States
  const [isRegenerateApiKeyOpen, setIsRegenerateApiKeyOpen] = useState(false)
  const [isDeactivateAccountOpen, setIsDeactivateAccountOpen] = useState(false)

  // API Key State
  const [apiKey, setApiKey] = useState("chq_live_98492018402910482901")
  const [copiedKey, setCopiedKey] = useState(false)

  // Toast / Feedback States
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Notification Preferences
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    campaignMilestones: true,
    lowBalanceWarning: true,
  })

  // 2FA Enabled State
  const [is2FAEnabled, setIs2FAEnabled] = useState(true)
  const [verificationCode, setVerificationCode] = useState("")

  const triggerToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey)
    setCopiedKey(true)
    triggerToast("API Key copied to clipboard")
    setTimeout(() => setCopiedKey(false), 2500)
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setIsEditProfileOpen(false)
    triggerToast("Profile information updated successfully")
  }

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault()
    setIsChangePasswordOpen(false)
    triggerToast("Password updated successfully")
  }

  const handleRegenerateKey = () => {
    const newKey = `chq_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`
    setApiKey(newKey)
    setIsRegenerateApiKeyOpen(false)
    triggerToast("New secret API key generated successfully")
  }

  const handleDeactivateAccount = () => {
    setIsDeactivateAccountOpen(false)
    triggerToast("Account deactivation request submitted")
  }

  const toggle2FA = () => {
    setIs2FAEnabled(!is2FAEnabled)
    setIs2FAOpen(false)
    triggerToast(!is2FAEnabled ? "2FA authentication enabled" : "2FA authentication disabled")
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-6xl mx-auto pb-12 relative"
    >
      {/* Dynamic Toast Feedback Notification */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-5 right-5 z-50 bg-foreground text-background px-4 py-3 rounded-2xl shadow-xl font-extrabold text-xs flex items-center gap-2 border border-border"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </motion.div>
      )}

      {/* Header Banner */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Account & System Settings</span>
            <User className="w-6 h-6 text-primary shrink-0" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage your personal profile, enterprise credentials, security parameters, and API integration.
          </p>
        </div>
      </motion.div>

      {/* User Hero Overview Card */}
      <motion.div variants={staggerItem} className="bg-card rounded-3xl border border-border/80 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-accent text-white flex items-center justify-center font-black text-xl shadow-lg shadow-primary/20 shrink-0">
              {profile.fullName.split(" ").map(n => n[0]).slice(0, 2).join("")}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black text-foreground">{profile.fullName}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-wider">
                  {profile.role}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> {profile.email}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5 font-medium flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" /> {profile.businessName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-stretch sm:self-auto">
            <button
              type="button"
              onClick={() => setIsEditProfileOpen(true)}
              className="flex-1 sm:flex-none h-10 px-4 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Profile
            </button>
            <button
              type="button"
              onClick={() => setIsChangePasswordOpen(true)}
              className="flex-1 sm:flex-none h-10 px-4 rounded-xl border border-border bg-muted/50 text-foreground font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-muted transition-all"
            >
              <Lock className="w-3.5 h-3.5" /> Security
            </button>
          </div>
        </div>
      </motion.div>

      {/* Main Settings Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Card 1: Profile & Business Details */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-foreground">Profile & Enterprise Information</h3>
                  <p className="text-[11px] text-muted-foreground">Account identity and agency registration</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Full Name</span>
                <span className="font-extrabold text-foreground">{profile.fullName}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Email Address</span>
                <span className="font-extrabold text-foreground">{profile.email}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Business Name</span>
                <span className="font-extrabold text-foreground truncate max-w-[180px]">{profile.businessName}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditProfileOpen(true)}
            className="w-full h-10 mt-3 rounded-xl border border-border bg-card text-foreground font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-muted transition-all"
          >
            <span>Update Profile Details</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Card 2: Security & 2FA */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-foreground">Security & 2FA Protection</h3>
                  <p className="text-[11px] text-muted-foreground">Password controls and two-factor authentication</p>
                </div>
              </div>
              <span className={cn(
                "px-2.5 py-0.5 rounded-full text-[10px] font-black",
                is2FAEnabled ? "bg-emerald-500/10 text-emerald-500" : "bg-warning/10 text-warning"
              )}>
                {is2FAEnabled ? "2FA Enabled" : "2FA Disabled"}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Password Status</span>
                <span className="font-bold text-foreground">Last updated 14 days ago</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40">
                <span className="text-muted-foreground font-semibold">Two-Factor Authentication</span>
                <span className="font-extrabold text-foreground">{is2FAEnabled ? "Active (Authenticator App)" : "Disabled"}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => setIsChangePasswordOpen(true)}
              className="flex-1 h-10 rounded-xl border border-border bg-card text-foreground font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-muted transition-all"
            >
              <Lock className="w-3.5 h-3.5" /> Change Password
            </button>
            <button
              type="button"
              onClick={() => setIs2FAOpen(true)}
              className="flex-1 h-10 rounded-xl bg-primary/10 text-primary font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-primary/20 transition-all"
            >
              <QrCode className="w-3.5 h-3.5" /> Manage 2FA
            </button>
          </div>
        </div>

        {/* Card 3: API Key & Automation */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-foreground">API Secret Key Management</h3>
                  <p className="text-[11px] text-muted-foreground">Automate campaign launches programmatically</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-extrabold text-muted-foreground uppercase text-[10px] tracking-wider block">Live API Secret Key</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={apiKey}
                  className="flex-1 h-10 px-3 text-xs font-mono font-bold bg-muted/60 border border-border/80 rounded-xl text-primary focus:outline-none truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="h-10 px-3.5 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center gap-1 hover:bg-primary/90 transition-all shrink-0"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsRegenerateApiKeyOpen(true)}
            className="w-full h-10 mt-3 rounded-xl border border-warning/40 bg-warning/10 text-warning font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-warning/20 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Regenerate API Secret Key
          </button>
        </div>

        {/* Card 4: Appearance & Interface Preferences */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-foreground">Theme & Display Mode</h3>
                  <p className="text-[11px] text-muted-foreground">Select preferred visual styling</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/40 border border-border/60">
              <div>
                <p className="text-xs font-extrabold text-foreground">Theme Preference</p>
                <p className="text-[11px] text-muted-foreground">Currently active: <span className="font-bold text-primary capitalize">{theme}</span></p>
              </div>

              <div className="flex items-center gap-1.5 bg-background p-1 rounded-xl border border-border/60">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5",
                    theme === "light" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Sun className="w-3.5 h-3.5" /> Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5",
                    theme === "dark" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Moon className="w-3.5 h-3.5" /> Dark
                </button>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-muted-foreground font-medium flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-primary" /> Changes take effect immediately across all dashboard views.
          </div>
        </div>

        {/* Card 5: System Notification Preferences */}
        <div className="bg-card rounded-3xl border border-border/80 p-5 sm:p-6 shadow-sm space-y-4 md:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-foreground">Notification Preferences</h3>
                <p className="text-[11px] text-muted-foreground">Configure automated email and system alerts</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/50 flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold text-foreground">Email Notifications</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Campaign status digests</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotifications(prev => ({ ...prev, emailAlerts: !prev.emailAlerts }))
                  triggerToast("Notification preference saved")
                }}
                className={cn(
                  "w-11 h-6 rounded-full transition-colors relative p-0.5",
                  notifications.emailAlerts ? "bg-primary" : "bg-muted-foreground/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white transition-transform shadow-xs",
                  notifications.emailAlerts ? "translate-x-5" : "translate-x-0"
                )} />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/50 flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold text-foreground">Milestone Alerts</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Fulfillment milestone triggers</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotifications(prev => ({ ...prev, campaignMilestones: !prev.campaignMilestones }))
                  triggerToast("Notification preference saved")
                }}
                className={cn(
                  "w-11 h-6 rounded-full transition-colors relative p-0.5",
                  notifications.campaignMilestones ? "bg-primary" : "bg-muted-foreground/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white transition-transform shadow-xs",
                  notifications.campaignMilestones ? "translate-x-5" : "translate-x-0"
                )} />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/50 flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold text-foreground">Low Balance Warnings</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Wallet top-up reminders</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotifications(prev => ({ ...prev, lowBalanceWarning: !prev.lowBalanceWarning }))
                  triggerToast("Notification preference saved")
                }}
                className={cn(
                  "w-11 h-6 rounded-full transition-colors relative p-0.5",
                  notifications.lowBalanceWarning ? "bg-primary" : "bg-muted-foreground/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white transition-transform shadow-xs",
                  notifications.lowBalanceWarning ? "translate-x-5" : "translate-x-0"
                )} />
              </button>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-card rounded-3xl border border-destructive/30 p-5 sm:p-6 shadow-sm space-y-3 md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-destructive/10 text-destructive">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-destructive">Account Deactivation</h3>
                <p className="text-[11px] text-muted-foreground">Permanently pause or deactivate your advertiser profile</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDeactivateAccountOpen(true)}
              className="h-9 px-4 rounded-xl bg-destructive text-white font-extrabold text-xs flex items-center justify-center gap-1.5 hover:bg-destructive/90 transition-all self-start sm:self-auto shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" /> Deactivate Account
            </button>
          </div>
        </div>
      </motion.div>

      {/* ─── SLIDE-OVER DRAWERS (SHEET) ────────────────────────────────────────── */}

      {/* 1. Edit Profile Drawer */}
      <Sheet open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Edit Profile Information</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Update your account credentials and enterprise business details.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                required
                value={profile.fullName}
                onChange={(e) => setProfile(p => ({ ...p, fullName: e.target.value }))}
                className="w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                value={profile.email}
                onChange={(e) => setProfile(p => ({ ...p, email: e.target.value }))}
                className="w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Business / Agency Name</label>
              <input
                type="text"
                required
                value={profile.businessName}
                onChange={(e) => setProfile(p => ({ ...p, businessName: e.target.value }))}
                className="w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"
              />
            </div>

            <SheetFooter className="p-0 pt-4 border-t border-border/50 flex flex-row gap-2">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="flex-1 h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90"
              >
                Save Changes
              </button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* 2. Change Password Drawer */}
      <Sheet open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Change Account Password</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Verify your current password to set up a new secure password.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Current Password</label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                className="w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">New Password</label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                className="w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">Confirm New Password</label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                className="w-full h-11 px-3.5 text-xs bg-muted/60 border border-border/80 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <SheetFooter className="p-0 pt-4 border-t border-border/50 flex flex-row gap-2">
              <button
                type="button"
                onClick={() => setIsChangePasswordOpen(false)}
                className="flex-1 h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90"
              >
                Update Password
              </button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* 3. Manage 2FA Drawer */}
      <Sheet open={is2FAOpen} onOpenChange={setIs2FAOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6">
          <SheetHeader className="p-0 border-b border-border/50 pb-4">
            <SheetTitle className="text-lg font-black text-foreground">Two-Factor Authentication (2FA)</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Add an extra layer of security using Google Authenticator or Authy.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4">
            {is2FAEnabled ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-2">
                <div className="flex items-center gap-2 text-emerald-500 font-extrabold">
                  <ShieldCheck className="w-4 h-4" /> 2FA Protection Active
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Your account is protected by an authenticator application code required at login.
                </p>
                <button
                  type="button"
                  onClick={toggle2FA}
                  className="mt-2 h-9 px-4 rounded-xl bg-destructive/10 text-destructive font-extrabold text-xs hover:bg-destructive/20 transition-all"
                >
                  Disable Two-Factor Authentication
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-muted/60 border border-border/60 text-center space-y-3">
                  <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl flex items-center justify-center border border-border">
                    <QrCode className="w-24 h-24 text-black" />
                  </div>
                  <p className="text-[11px] font-mono text-muted-foreground">Secret: CHQ-8941-2094-SECRET</p>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-foreground mb-1 block uppercase tracking-wider">6-Digit Verification Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="123456"
                    className="w-full h-11 px-3.5 text-center text-base tracking-widest bg-muted/60 border border-border/80 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 font-bold"
                  />
                </div>

                <SheetFooter className="p-0 pt-2 flex flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => setIs2FAOpen(false)}
                    className="flex-1 h-11 rounded-xl border border-border text-foreground font-bold text-xs hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={toggle2FA}
                    disabled={verificationCode.length < 6}
                    className="flex-1 h-11 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-50"
                  >
                    Enable 2FA
                  </button>
                </SheetFooter>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* ─── CONFIRMATION MODALS (DIALOG) ────────────────────────────────────── */}

      {/* 1. Regenerate API Key Modal */}
      <Dialog open={isRegenerateApiKeyOpen} onOpenChange={setIsRegenerateApiKeyOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-foreground">Regenerate Secret API Key?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              Warning: Regenerating your live API key will <span className="font-bold text-foreground">immediately invalidate</span> your current secret key. Any active API integrations or automated scripts using the old key will stop working.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button
              type="button"
              onClick={() => setIsRegenerateApiKeyOpen(false)}
              className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRegenerateKey}
              className="flex-1 h-11 rounded-xl bg-amber-600 text-white font-extrabold text-xs shadow-md shadow-amber-600/20 hover:bg-amber-700"
            >
              Yes, Regenerate Key
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2. Deactivate Account Danger Modal */}
      <Dialog open={isDeactivateAccountOpen} onOpenChange={setIsDeactivateAccountOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-border shadow-2xl">
          <DialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <DialogTitle className="text-lg font-black text-destructive">Deactivate Advertiser Account?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              Are you sure you want to deactivate your CampaignHQ account? Your running campaigns will be paused and your wallet balance will remain preserved for payout request.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button
              type="button"
              onClick={() => setIsDeactivateAccountOpen(false)}
              className="flex-1 h-11 rounded-xl border border-border text-foreground font-extrabold text-xs hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeactivateAccount}
              className="flex-1 h-11 rounded-xl bg-destructive text-white font-extrabold text-xs shadow-md shadow-destructive/20 hover:bg-destructive/90"
            >
              Confirm Deactivation
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </motion.div>
  )
}
