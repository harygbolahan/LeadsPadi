import { useState } from "react"
import { motion } from "framer-motion"
import { User, Lock, Sliders, Key, Check, ShieldCheck, Moon, Sun, Save, Copy } from "lucide-react"
import { useUIStore } from "@/stores/uiStore"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "preferences" | "api">("profile")
  const { theme, setTheme } = useUIStore()
  const [saved, setSaved] = useState(false)
  const [copiedKey, setCopiedKey] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const handleCopyKey = () => {
    navigator.clipboard.writeText("chq_live_98492018402910482901")
    setCopiedKey(true)
    setTimeout(() => setCopiedKey(false), 2500)
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-5xl mx-auto"
    >
      {/* Header */}
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">Account & System Settings</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Manage profile information, password security, API keys, and UI appearance
        </p>
      </motion.div>

      {/* Grid: Left Navigation Tabs + Right Content Pane */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Navigation Tabs (Mobile horizontal slider, Desktop vertical list) */}
        <div className="bg-card rounded-3xl border border-border/80 p-2 shadow-sm flex md:flex-col gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={cn(
              "flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap text-left",
              activeTab === "profile" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <User className="w-4 h-4" /> Profile & Business
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={cn(
              "flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap text-left",
              activeTab === "security" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <Lock className="w-4 h-4" /> Security & 2FA
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preferences")}
            className={cn(
              "flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap text-left",
              activeTab === "preferences" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <Sliders className="w-4 h-4" /> Appearance
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("api")}
            className={cn(
              "flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap text-left",
              activeTab === "api" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <Key className="w-4 h-4" /> API Access
          </button>
        </div>

        {/* Content Pane */}
        <div className="md:col-span-3 bg-card rounded-3xl border border-border/80 p-6 sm:p-7 shadow-sm">
          {activeTab === "profile" && (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="border-b border-border/60 pb-3">
                <h3 className="text-base font-black text-foreground tracking-tight">Profile & Enterprise Information</h3>
                <p className="text-xs text-muted-foreground">Update account name, contact email, and business details</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    defaultValue="Oyekanmi Mubarak Gbolahan"
                    className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    defaultValue="mubarak@campaignhq.com"
                    className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Business / Agency Name</label>
                <input
                  type="text"
                  defaultValue="CampaignHQ Digital Media Enterprise"
                  className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-semibold"
                />
              </div>

              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all flex items-center gap-2"
              >
                {saved ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
                <span>{saved ? "Changes Saved!" : "Save Profile Settings"}</span>
              </button>
            </form>
          )}

          {activeTab === "security" && (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="border-b border-border/60 pb-3">
                <h3 className="text-base font-black text-foreground tracking-tight">Security & Two-Factor Authentication</h3>
                <p className="text-xs text-muted-foreground">Keep your account password secure</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-foreground mb-1 block uppercase tracking-wider">New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    className="w-full h-11 px-3.5 text-xs sm:text-sm bg-muted/50 border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-primary text-white font-extrabold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Update Password</span>
              </button>
            </form>
          )}

          {activeTab === "preferences" && (
            <div className="space-y-5">
              <div className="border-b border-border/60 pb-3">
                <h3 className="text-base font-black text-foreground tracking-tight">Appearance & Theme Preferences</h3>
                <p className="text-xs text-muted-foreground">Switch between light obsidian and dark theme modes</p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/40 p-5 rounded-2xl border border-border/60">
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-foreground">Theme Mode</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Currently using {theme} mode</p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme("light")}
                    className={cn(
                      "h-10 px-4 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-2",
                      theme === "light"
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-card border-border/80 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Sun className="w-4 h-4" /> Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme("dark")}
                    className={cn(
                      "h-10 px-4 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-2",
                      theme === "dark"
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-card border-border/80 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Moon className="w-4 h-4" /> Dark
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "api" && (
            <div className="space-y-5">
              <div className="border-b border-border/60 pb-3">
                <h3 className="text-base font-black text-foreground tracking-tight">API Key Management</h3>
                <p className="text-xs text-muted-foreground">Use secret API tokens to automate campaign launching programmatically</p>
              </div>

              <div className="bg-muted/40 border border-border/60 rounded-2xl p-4 space-y-2">
                <label className="text-xs font-bold text-foreground block uppercase tracking-wider">Secret API Key (Live)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value="chq_live_98492018402910482901"
                    className="flex-1 h-11 px-3.5 text-xs font-mono font-bold bg-card border border-border/80 rounded-xl text-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="h-11 px-4 rounded-xl bg-primary text-white font-extrabold text-xs flex items-center gap-1.5 hover:bg-primary/90 transition-all flex-shrink-0"
                  >
                    {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedKey ? "Copied!" : "Copy Key"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
