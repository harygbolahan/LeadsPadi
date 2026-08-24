import { useState } from "react"
import { motion } from "framer-motion"
import QRCode from "qrcode"
import {
  User, Lock, ShieldCheck, Moon, Sun, Trash2,
  QrCode, AlertTriangle, Building, Mail, CheckCircle2,
  Edit3, ChevronRight, Zap, Monitor, Smartphone, KeyRound, Copy, Plus,
} from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import {
  useProfile, useUpdateProfile, useChangePassword,
  useSessions, useRevokeSession,
  useEnableTwoFactor, useConfirmTwoFactor, useDisableTwoFactor, useResendVerification,
  useVerifyEmailOtp,
  useApiKeys, useCreateApiKey, useRevokeApiKey,
} from "@/hooks/api/useProfile"
import { ApiError } from "@/lib/apiClient"
import { cn, timeAgo } from "@/lib/utils"
// import {
//   NOTIFICATION_CHANNEL_LABELS, NOTIFICATION_TYPE_LABELS, type TwoFactorSetup,
// } from "@/types/profile"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter,
} from "@/components/ui/sheet"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import type { TwoFactorSetup } from "@/types/profile"

const inputClass =
  "w-full h-10 px-3.5 text-xs bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring font-medium"

export function SettingsPage() {
  const { theme, setTheme } = useUIStore()

  const { data: profile, isLoading: profileLoading } = useProfile()
  const updateProfile = useUpdateProfile()
  const changePassword = useChangePassword()

  const { data: sessions, isLoading: sessionsLoading } = useSessions()
  const revokeSession = useRevokeSession()

  const { data: apiKeys, isLoading: apiKeysLoading } = useApiKeys()
  const createApiKey = useCreateApiKey()
  const revokeApiKey = useRevokeApiKey()

  // const { data: notificationPrefs, isLoading: prefsLoading } = useNotificationPreferences()
  // const updatePrefs = useUpdateNotificationPreferences()

  const enableTwoFactor = useEnableTwoFactor()
  const confirmTwoFactor = useConfirmTwoFactor()
  const disableTwoFactor = useDisableTwoFactor()
  const resendVerification = useResendVerification()
  const verifyEmailOtp = useVerifyEmailOtp()

  // Drawer / Modal States
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [is2FAOpen, setIs2FAOpen] = useState(false)
  const [confirmRevokeSession, setConfirmRevokeSession] = useState<number | null>(null)
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false)
  const [newKeyName, setNewKeyName] = useState("")
  const [revealedKey, setRevealedKey] = useState<string | null>(null)
  const [keyError, setKeyError] = useState<string | null>(null)
  const [confirmRevokeApiKey, setConfirmRevokeApiKey] = useState<number | null>(null)

  // Forms
  const [profileForm, setProfileForm] = useState({ name: "", email: "", phone: "" })
  const [profileError, setProfileError] = useState<string | null>(null)

  const [passwordForm, setPasswordForm] = useState({ current_password: "", password: "", password_confirmation: "" })
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const [twoFactorSetup, setTwoFactorSetup] = useState<TwoFactorSetup | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [recoveryAcknowledged, setRecoveryAcknowledged] = useState(false)
  const [verificationCode, setVerificationCode] = useState("")
  const [disablePassword, setDisablePassword] = useState("")
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null)

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const triggerToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const [emailOtpVisible, setEmailOtpVisible] = useState(false)
  const [emailOtpCode, setEmailOtpCode] = useState("")
  const [emailOtpError, setEmailOtpError] = useState<string | null>(null)

  const handleResendVerification = async () => {
    try {
      const res = await resendVerification.mutateAsync()
      setEmailOtpVisible(true)
      setEmailOtpError(null)
      triggerToast(res.message)
    } catch (err) {
      triggerToast(err instanceof ApiError ? err.message : "Couldn't send the verification email. Try again shortly.")
    }
  }

  const handleVerifyEmailOtp = async () => {
    setEmailOtpError(null)
    try {
      await verifyEmailOtp.mutateAsync(emailOtpCode)
      setEmailOtpVisible(false)
      setEmailOtpCode("")
      triggerToast("Email verified!")
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errorCode === "OTP_INVALID") {
          setEmailOtpError("That code is incorrect. Please try again.")
        } else if (err.errorCode === "OTP_EXPIRED") {
          setEmailOtpError("That code has expired. Request a new one.")
        } else {
          setEmailOtpError(err.message)
        }
      } else {
        setEmailOtpError("Something went wrong. Please try again.")
      }
    }
  }

  const openEditProfile = () => {
    if (!profile) return
    setProfileForm({ name: profile.name, email: profile.email, phone: profile.phone ?? "" })
    setProfileError(null)
    setIsEditProfileOpen(true)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setProfileError(null)
    try {
      await updateProfile.mutateAsync({
        ...(profileForm.name !== profile.name ? { name: profileForm.name } : {}),
        ...(profileForm.email !== profile.email ? { email: profileForm.email } : {}),
        ...(profileForm.phone !== (profile.phone ?? "") ? { phone: profileForm.phone || null } : {}),
      })
      setIsEditProfileOpen(false)
      triggerToast("Profile information updated successfully")
    } catch (err) {
      setProfileError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.")
    }
  }

  const openChangePassword = () => {
    setPasswordForm({ current_password: "", password: "", password_confirmation: "" })
    setPasswordError(null)
    setIsChangePasswordOpen(true)
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError(null)
    try {
      await changePassword.mutateAsync(passwordForm)
      setIsChangePasswordOpen(false)
      triggerToast("Password updated successfully. Other devices have been signed out.")
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === "INVALID_CURRENT_PASSWORD") {
        setPasswordError("Your current password is incorrect.")
      } else {
        setPasswordError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.")
      }
    }
  }

  const open2FADrawer = async () => {
    if (!profile) return
    setTwoFactorError(null)
    setVerificationCode("")
    setDisablePassword("")
    setRecoveryAcknowledged(false)
    setIs2FAOpen(true)
    if (!profile?.two_factor_enabled) {
      try {
        const setup = await enableTwoFactor.mutateAsync()
        setTwoFactorSetup(setup)
        const dataUrl = await QRCode.toDataURL(setup.qr_code_url, { width: 200, margin: 1 })
        setQrDataUrl(dataUrl)
      } catch (err) {
        setTwoFactorError(err instanceof ApiError ? err.message : "Couldn't start 2FA setup. Please try again.")
      }
    }
  }

  const handleConfirm2FA = async () => {
    setTwoFactorError(null)
    try {
      await confirmTwoFactor.mutateAsync(verificationCode)
      setIs2FAOpen(false)
      setTwoFactorSetup(null)
      setQrDataUrl(null)
      triggerToast("Two-factor authentication enabled")
    } catch (err) {
      setTwoFactorError(
        err instanceof ApiError && err.errorCode === "INVALID_TWO_FACTOR_CODE"
          ? "That code didn't match. Check your authenticator app and try again."
          : err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      )
    }
  }

  const handleDisable2FA = async () => {
    setTwoFactorError(null)
    try {
      await disableTwoFactor.mutateAsync(disablePassword)
      setIs2FAOpen(false)
      triggerToast("Two-factor authentication disabled")
    } catch (err) {
      setTwoFactorError(
        err instanceof ApiError && err.errorCode === "INVALID_CURRENT_PASSWORD"
          ? "Your password is incorrect."
          : err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      )
    }
  }

  // const handleTogglePreference = async (notificationType: string, channelCode: string, current: boolean) => {
  //   try {
  //     await updatePrefs.mutateAsync({
  //       preferences: [{ notification_type: notificationType, channel_code: channelCode, is_enabled: !current }],
  //     })
  //     triggerToast("Notification preference saved")
  //   } catch (err) {
  //     triggerToast(err instanceof ApiError ? err.message : "Couldn't save that preference.")
  //   }
  // }

  const handleRevokeSession = async () => {
    if (confirmRevokeSession === null) return
    try {
      await revokeSession.mutateAsync(confirmRevokeSession)
      setConfirmRevokeSession(null)
      triggerToast("Device signed out")
    } catch {
      setConfirmRevokeSession(null)
      triggerToast("Couldn't sign out that device.")
    }
  }

  const handleCreateApiKey = async () => {
    setKeyError(null)
    try {
      const key = await createApiKey.mutateAsync(newKeyName.trim() || "Untitled key")
      setRevealedKey(key.key)
    } catch (err) {
      setKeyError(err instanceof ApiError ? err.message : "Couldn't create that key. Please try again.")
    }
  }

  const closeCreateKeySheet = () => {
    setIsCreateKeyOpen(false)
    setNewKeyName("")
    setRevealedKey(null)
    setKeyError(null)
  }

  const handleRevokeApiKey = async () => {
    if (confirmRevokeApiKey === null) return
    try {
      await revokeApiKey.mutateAsync(confirmRevokeApiKey)
      setConfirmRevokeApiKey(null)
      triggerToast("API key revoked")
    } catch {
      setConfirmRevokeApiKey(null)
      triggerToast("Couldn't revoke that key.")
    }
  }

  // const groupedPreferences = (notificationPrefs ?? []).reduce<Record<string, typeof notificationPrefs>>((acc, pref) => {
  //   acc[pref.notification_type] = [...(acc[pref.notification_type] ?? []), pref]
  //   return acc
  // }, {})

  const fullName = profile?.name ?? "…"
  const initials = fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-6xl mx-auto pb-12 relative font-sans"
    >
      {/* Toast */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-5 right-5 z-50 bg-foreground text-background px-4 py-3 rounded-xl shadow-md text-xs font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </motion.div>
      )}

      {/* Header Banner */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <span>Profile & Account Settings</span>
            <User className="w-6 h-6 text-primary shrink-0" />
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage your personal profile, security options, notification channels, and active devices.
          </p>
        </div>
      </motion.div>

      {/* User Hero Overview Card */}
      <motion.div variants={staggerItem} className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm">
        {profileLoading ? (
          <div className="flex items-center gap-4">
            <Skeleton className="w-14 h-14 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40 rounded-md" />
              <Skeleton className="h-3.5 w-56 rounded-md" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-extrabold text-xl shrink-0">
                {initials}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold text-foreground">{fullName}</h2>
                  {!profile?.email_verified_at && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-semibold uppercase tracking-wider">
                      Email Unverified
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5 font-medium">
                  <Mail className="w-3.5 h-3.5" /> {profile?.email}
                </p>
                {!profile?.email_verified_at && !emailOtpVisible && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendVerification.isPending}
                    className="mt-1.5 text-[11px] font-semibold text-primary hover:underline disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {resendVerification.isPending ? "Sending..." : "Verify email"}
                  </button>
                )}
                {!profile?.email_verified_at && emailOtpVisible && (
                  <div className="mt-2 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={emailOtpCode}
                        onChange={(e) => setEmailOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="6-digit code"
                        className="h-8 w-28 px-2.5 text-xs font-semibold bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring tracking-widest"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyEmailOtp}
                        disabled={emailOtpCode.length < 6 || verifyEmailOtp.isPending}
                        className="h-8 px-3 text-[11px] font-semibold rounded-lg bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {verifyEmailOtp.isPending ? "Verifying..." : "Verify"}
                      </button>
                      <button
                        type="button"
                        onClick={handleResendVerification}
                        disabled={resendVerification.isPending}
                        className="text-[11px] font-semibold text-primary hover:underline disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        Resend code
                      </button>
                    </div>
                    {emailOtpError && <p className="text-[11px] font-medium text-destructive">{emailOtpError}</p>}
                  </div>
                )}
                {profile?.phone && (
                  <p className="text-[11px] text-muted-foreground mt-0.5 font-medium flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5" /> {profile.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-stretch sm:self-auto">
              <button
                type="button"
                onClick={openEditProfile}
                className="flex-1 sm:flex-none h-10 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors shadow-sm"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Profile
              </button>
              <button
                type="button"
                onClick={openChangePassword}
                className="flex-1 sm:flex-none h-10 px-4 rounded-xl border border-border bg-background text-foreground font-semibold text-xs flex items-center justify-center gap-2 hover:bg-muted transition-colors"
              >
                <Lock className="w-3.5 h-3.5" /> Security
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Main Settings Grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Card 1: Profile Details */}
        <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Profile Information</h3>
                  <p className="text-[11px] text-muted-foreground">Your account identity</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-muted-foreground font-medium">Full Name</span>
                <span className="font-bold text-foreground">{profile?.name ?? "—"}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-muted-foreground font-medium">Email Address</span>
                <span className="font-bold text-foreground truncate max-w-[180px]">{profile?.email ?? "—"}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-muted-foreground font-medium">Phone</span>
                <span className="font-bold text-foreground">{profile?.phone ?? "Not set"}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditProfile}
            className="w-full h-10 mt-3 rounded-xl border border-border bg-background text-foreground font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-muted transition-colors"
          >
            <span>Update Profile Details</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Card 2: Security & 2FA */}
        <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Security & 2FA Protection</h3>
                  <p className="text-[11px] text-muted-foreground">Password controls and 2FA authentication</p>
                </div>
              </div>
              <span className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0",
                profile?.two_factor_enabled
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
              )}>
                {profile?.two_factor_enabled ? "2FA Enabled" : "2FA Disabled"}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-muted-foreground font-medium">Two-Factor Authentication</span>
                <span className="font-bold text-foreground">
                  {profile?.two_factor_enabled ? "Active (Authenticator App)" : "Disabled"}
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-muted-foreground font-medium">Last Login</span>
                <span className="font-bold text-foreground">
                  {profile?.last_login_at ? timeAgo(profile.last_login_at) : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={openChangePassword}
              className="flex-1 h-10 rounded-xl border border-border bg-background text-foreground font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-muted transition-colors"
            >
              <Lock className="w-3.5 h-3.5" /> Change Password
            </button>
            <button
              type="button"
              onClick={open2FADrawer}
              className="flex-1 h-10 rounded-xl bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-primary/20 transition-colors"
            >
              <QrCode className="w-3.5 h-3.5" /> Manage 2FA
            </button>
          </div>
        </div>

        {/* Card 3: Active Sessions */}
        <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Active Sessions</h3>
                  <p className="text-[11px] text-muted-foreground">Devices currently signed in to your account</p>
                </div>
              </div>
            </div>

            {sessionsLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ) : !sessions || sessions.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No active sessions found.</p>
            ) : (
              <div className="space-y-2 text-xs max-h-48 overflow-y-auto pr-0.5">
                {sessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60 gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Smartphone className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-foreground truncate flex items-center gap-1.5">
                          {session.name}
                          {session.current && (
                            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-semibold uppercase">This device</span>
                          )}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-medium">
                          {session.last_used_at ? `Active ${timeAgo(session.last_used_at)}` : "Never used"}
                        </p>
                      </div>
                    </div>
                    {!session.current && (
                      <button
                        type="button"
                        onClick={() => setConfirmRevokeSession(session.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                        title="Sign out this device"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Card 4: API Keys */}
        <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">API Keys</h3>
                  <p className="text-[11px] text-muted-foreground">For partner and reseller integrations</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateKeyOpen(true)}
                className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors shrink-0"
                title="Generate new key"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {apiKeysLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ) : !apiKeys || apiKeys.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No API keys generated yet.</p>
            ) : (
              <div className="space-y-2 text-xs max-h-48 overflow-y-auto pr-0.5">
                {apiKeys.map((key) => (
                  <div key={key.id} className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60 gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <KeyRound className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-foreground truncate">{key.name}</p>
                        <p className="text-[10px] text-muted-foreground font-medium">
                          {key.last_used_at ? `Used ${timeAgo(key.last_used_at)}` : "Never used"}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmRevokeApiKey(key.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                      title="Revoke this key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Card 5: Appearance Theme */}
        <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Sun className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Theme & Display Mode</h3>
                  <p className="text-[11px] text-muted-foreground">Select your visual styling mode</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border">
              <div>
                <p className="text-xs font-bold text-foreground">Theme Mode</p>
                <p className="text-[11px] text-muted-foreground">Active: <span className="font-semibold text-primary capitalize">{theme}</span></p>
              </div>

              <div className="flex items-center gap-1 bg-background p-1 rounded-xl border border-border">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5",
                    theme === "light" ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Sun className="w-3.5 h-3.5" /> Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5",
                    theme === "dark" ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Moon className="w-3.5 h-3.5" /> Dark
                </button>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-muted-foreground font-medium flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-primary" /> Theme changes apply across all dashboard views.
          </div>
        </div>

        {/* Card 6: Notification Preferences */}
        {/* <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4 md:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">Notification Preferences</h3>
                <p className="text-[11px] text-muted-foreground">Manage real-time alerts across channels</p>
              </div>
            </div>
          </div>

          {prefsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : Object.keys(groupedPreferences).length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No configurable notification types available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(groupedPreferences).map(([type, prefs]) => (
                <div key={type} className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-2.5">
                  <p className="text-xs font-bold text-foreground">{NOTIFICATION_TYPE_LABELS[type] ?? type}</p>
                  <div className="space-y-2">
                    {(prefs ?? []).map((pref) => (
                      <div key={pref.channel_code} className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                          {NOTIFICATION_CHANNEL_LABELS[pref.channel_code] ?? pref.channel_code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTogglePreference(pref.notification_type, pref.channel_code, pref.is_enabled)}
                          className={cn(
                            "w-9 h-5 rounded-full transition-colors relative p-0.5 shrink-0",
                            pref.is_enabled ? "bg-primary" : "bg-muted-foreground/30",
                          )}
                        >
                          <div className={cn(
                            "w-4 h-4 rounded-full bg-white transition-transform shadow-xs",
                            pref.is_enabled ? "translate-x-4" : "translate-x-0",
                          )} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div> */}
      </motion.div>

      {/* Edit Profile Drawer */}
      <Sheet open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6 bg-card border-l border-border">
          <SheetHeader className="p-0 border-b border-border pb-4">
            <SheetTitle className="text-base font-bold text-foreground">Edit Profile Information</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Changing your email requires re-verification before campaigns can be submitted.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            {profileError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{profileError}</span>
              </div>
            )}

            <div>
              <label htmlFor="settings-name" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Full Name</label>
              <input
                id="settings-name"
                type="text"
                required
                minLength={2}
                maxLength={255}
                value={profileForm.name}
                onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="settings-email" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Email Address</label>
              <input
                id="settings-email"
                type="email"
                required
                value={profileForm.email}
                onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="settings-phone" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Phone</label>
              <input
                id="settings-phone"
                type="tel"
                maxLength={30}
                value={profileForm.phone}
                onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                className={inputClass}
              />
            </div>

            <SheetFooter className="p-0 pt-4 border-t border-border flex flex-row gap-2">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="flex-1 h-10 rounded-xl border border-border text-foreground font-semibold text-xs hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {updateProfile.isPending ? "Saving..." : "Save Changes"}
              </button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Change Password Drawer */}
      <Sheet open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6 bg-card border-l border-border">
          <SheetHeader className="p-0 border-b border-border pb-4">
            <SheetTitle className="text-base font-bold text-foreground">Change Account Password</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Updating your password signs out all other devices.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            {passwordError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{passwordError}</span>
              </div>
            )}

            <div>
              <label htmlFor="settings-current-password" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Current Password</label>
              <input
                id="settings-current-password"
                type="password"
                required
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm((f) => ({ ...f, current_password: e.target.value }))}
                placeholder="••••••••••••"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="settings-new-password" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">New Password</label>
              <input
                id="settings-new-password"
                type="password"
                required
                minLength={8}
                value={passwordForm.password}
                onChange={(e) => setPasswordForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="••••••••••••"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="settings-confirm-password" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Confirm New Password</label>
              <input
                id="settings-confirm-password"
                type="password"
                required
                minLength={8}
                value={passwordForm.password_confirmation}
                onChange={(e) => setPasswordForm((f) => ({ ...f, password_confirmation: e.target.value }))}
                placeholder="••••••••••••"
                className={inputClass}
              />
            </div>

            <SheetFooter className="p-0 pt-4 border-t border-border flex flex-row gap-2">
              <button
                type="button"
                onClick={() => setIsChangePasswordOpen(false)}
                className="flex-1 h-10 rounded-xl border border-border text-foreground font-semibold text-xs hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={changePassword.isPending}
                className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {changePassword.isPending ? "Updating..." : "Update Password"}
              </button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Manage 2FA Drawer */}
      <Sheet open={is2FAOpen} onOpenChange={setIs2FAOpen}>
        <SheetContent side="right" className="p-6 sm:max-w-md w-full space-y-6 overflow-y-auto bg-card border-l border-border">
          <SheetHeader className="p-0 border-b border-border pb-4">
            <SheetTitle className="text-base font-bold text-foreground">Two-Factor Authentication (2FA)</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Add an extra layer of security using an authenticator app.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4">
            {twoFactorError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{twoFactorError}</span>
              </div>
            )}

            {profile?.two_factor_enabled ? (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                    <ShieldCheck className="w-4 h-4" /> 2FA Protection Active
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Your account requires an authenticator app code at login.
                  </p>
                </div>
                <div>
                  <label htmlFor="settings-disable-2fa-password" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">Confirm Password to Disable</label>
                  <input
                    id="settings-disable-2fa-password"
                    type="password"
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    placeholder="••••••••••••"
                    className={inputClass}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleDisable2FA}
                  disabled={disableTwoFactor.isPending || !disablePassword}
                  className="w-full h-10 rounded-xl bg-destructive text-white font-semibold text-xs hover:bg-destructive/90 transition-colors disabled:opacity-50"
                >
                  {disableTwoFactor.isPending ? "Disabling..." : "Disable Two-Factor Authentication"}
                </button>
              </div>
            ) : enableTwoFactor.isPending ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : twoFactorSetup ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-muted/40 border border-border text-center space-y-3">
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt="2FA QR code" className="w-32 h-32 mx-auto rounded-xl border border-border bg-white p-1" />
                  ) : (
                    <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl flex items-center justify-center border border-border">
                      <QrCode className="w-24 h-24 text-black" />
                    </div>
                  )}
                  <p className="text-[11px] font-mono text-muted-foreground break-all">Secret: {twoFactorSetup.secret}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-2">
                  <p className="font-bold text-foreground">Save your recovery codes</p>
                  <p className="text-muted-foreground">These are shown once — store them somewhere safe.</p>
                  <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] text-foreground">
                    {twoFactorSetup.recovery_codes.map((code) => (
                      <span key={code} className="bg-card border border-border rounded-md px-2 py-1 text-center font-bold">{code}</span>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={recoveryAcknowledged}
                      onChange={(e) => setRecoveryAcknowledged(e.target.checked)}
                      className="rounded"
                    />
                    <span className="font-semibold text-foreground">I've saved these recovery codes</span>
                  </label>
                </div>

                <div>
                  <label htmlFor="settings-2fa-code" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">6-Digit Verification Code</label>
                  <input
                    id="settings-2fa-code"
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full h-11 px-3.5 text-center text-base tracking-widest bg-background border border-input rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-ring font-bold"
                  />
                </div>

                <SheetFooter className="p-0 pt-2 flex flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => { setIs2FAOpen(false); setTwoFactorSetup(null); setQrDataUrl(null) }}
                    className="flex-1 h-10 rounded-xl border border-border text-foreground font-semibold text-xs hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm2FA}
                    disabled={verificationCode.length < 6 || !recoveryAcknowledged || confirmTwoFactor.isPending}
                    className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {confirmTwoFactor.isPending ? "Verifying..." : "Enable 2FA"}
                  </button>
                </SheetFooter>
              </div>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>

      {/* Revoke Session Modal */}
      <Dialog open={confirmRevokeSession !== null} onOpenChange={(open) => !open && setConfirmRevokeSession(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-card border border-border shadow-xl">
          <DialogHeader>
            <div className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <Trash2 className="w-5 h-5" />
            </div>
            <DialogTitle className="text-base font-bold text-foreground">Sign Out This Device?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              This device will be immediately signed out of your account.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button
              type="button"
              onClick={() => setConfirmRevokeSession(null)}
              className="flex-1 h-10 rounded-xl border border-border text-foreground font-semibold text-xs hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRevokeSession}
              disabled={revokeSession.isPending}
              className="flex-1 h-10 rounded-xl bg-destructive text-white font-semibold text-xs shadow-sm hover:bg-destructive/90 transition-colors disabled:opacity-60"
            >
              {revokeSession.isPending ? "Signing out..." : "Yes, Sign Out"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Generate API Key Sheet */}
      <Sheet open={isCreateKeyOpen} onOpenChange={(open) => !open && closeCreateKeySheet()}>
        <SheetContent className="sm:max-w-md bg-card border-l border-border">
          <SheetHeader>
            <SheetTitle className="text-base font-bold">{revealedKey ? "Save Your API Key" : "Generate API Key"}</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {revealedKey
                ? "This key won't be shown again — copy it now."
                : "Used to authenticate partner/reseller API requests (action=add/status/balance/cancel)."}
            </SheetDescription>
          </SheetHeader>

          <div className="p-4 space-y-4">
            {keyError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{keyError}</span>
              </div>
            )}

            {revealedKey ? (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-2">
                <p className="font-bold text-foreground">You won't be able to see this key again</p>
                <div className="flex items-center gap-2 bg-background border border-input rounded-xl px-3 py-2">
                  <code className="font-mono text-[11px] text-foreground break-all flex-1">{revealedKey}</code>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(revealedKey)}
                    className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors shrink-0"
                    title="Copy to clipboard"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="settings-api-key-name" className="text-xs font-semibold text-foreground mb-1 block uppercase tracking-wider">
                  Key Name
                </label>
                <input
                  id="settings-api-key-name"
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g. My Reseller Storefront"
                  className={inputClass}
                />
              </div>
            )}

            <SheetFooter className="p-0 pt-2 flex flex-row gap-2">
              {revealedKey ? (
                <button
                  type="button"
                  onClick={closeCreateKeySheet}
                  className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition-colors"
                >
                  Done
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={closeCreateKeySheet}
                    className="flex-1 h-10 rounded-xl border border-border text-foreground font-semibold text-xs hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateApiKey}
                    disabled={createApiKey.isPending}
                    className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {createApiKey.isPending ? "Generating..." : "Generate Key"}
                  </button>
                </>
              )}
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>

      {/* Revoke API Key Modal */}
      <Dialog open={confirmRevokeApiKey !== null} onOpenChange={(open) => !open && setConfirmRevokeApiKey(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-card border border-border shadow-xl">
          <DialogHeader>
            <div className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-2">
              <Trash2 className="w-5 h-5" />
            </div>
            <DialogTitle className="text-base font-bold text-foreground">Revoke This API Key?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed mt-1">
              Any integration using this key will immediately stop working. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 flex flex-row gap-2">
            <button
              type="button"
              onClick={() => setConfirmRevokeApiKey(null)}
              className="flex-1 h-10 rounded-xl border border-border text-foreground font-semibold text-xs hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRevokeApiKey}
              disabled={revokeApiKey.isPending}
              className="flex-1 h-10 rounded-xl bg-destructive text-white font-semibold text-xs shadow-sm hover:bg-destructive/90 transition-colors disabled:opacity-60"
            >
              {revokeApiKey.isPending ? "Revoking..." : "Yes, Revoke"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
