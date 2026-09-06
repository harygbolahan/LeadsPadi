import { Send } from "lucide-react"

export function TelegramFab() {
  return (
    <a
      href="https://t.me"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Join Telegram"
      className="fixed bottom-22 right-4 sm:right-6 md:bottom-6 md:right-6 z-50 w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#0088cc] hover:bg-[#0077b5] text-white flex items-center justify-center shadow-lg shadow-[#0088cc]/30 hover:shadow-xl hover:shadow-[#0088cc]/40 hover:scale-105 active:scale-95 transition-all duration-200 group cursor-pointer"
    >
      <Send className="w-5 h-5 sm:w-6 sm:h-6 -translate-x-0.5 translate-y-0.5 group-hover:rotate-6 transition-transform" />
    </a>
  )
}
