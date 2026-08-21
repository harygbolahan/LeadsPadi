import { motion } from "framer-motion"
import { GraduationCap, ExternalLink, PlayCircle } from "lucide-react"
import { useTutorials } from "@/hooks/api/useTutorials"
import { toEmbedUrl } from "@/lib/videoEmbed"
import { staggerContainer, staggerItem } from "@/components/common/PageTransition"
import { EmptyState } from "@/components/common/EmptyState"
import { Skeleton } from "@/components/ui/skeleton"
import type { Tutorial } from "@/types/tutorial"

function TutorialCard({ tutorial }: { tutorial: Tutorial }) {
  return (
    <motion.div
      variants={staggerItem}
      className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col"
    >
      {tutorial.content_type === "video" && tutorial.media_url && (
        <VideoBlock url={tutorial.media_url} title={tutorial.title} />
      )}

      {tutorial.content_type === "image" && tutorial.media_url && (
        <img src={tutorial.media_url} alt={tutorial.title} className="w-full aspect-video object-cover" />
      )}

      <div className="p-4 sm:p-5 space-y-1.5 flex-1">
        <h3 className="text-sm font-bold text-foreground">{tutorial.title}</h3>
        {tutorial.body && (
          <p className={tutorial.content_type === "text"
            ? "text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line"
            : "text-xs text-muted-foreground leading-relaxed"}
          >
            {tutorial.body}
          </p>
        )}
      </div>
    </motion.div>
  )
}

function VideoBlock({ url, title }: { url: string; title: string }) {
  const embedSrc = toEmbedUrl(url)

  if (!embedSrc) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 aspect-video bg-muted text-muted-foreground hover:text-foreground transition-colors text-xs font-semibold"
      >
        <PlayCircle className="w-5 h-5" /> Watch video <ExternalLink className="w-3.5 h-3.5" />
      </a>
    )
  }

  return (
    <div className="aspect-video bg-black">
      <iframe
        src={embedSrc}
        title={title}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  )
}

export function TutorialPage() {
  const { data: tutorials, isLoading } = useTutorials()

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <span>Tutorials</span>
          <GraduationCap className="w-6 h-6 text-primary" />
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Guides and walkthroughs to help you get the most out of CampaignHQ.
        </p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : !tutorials || tutorials.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="w-6 h-6 text-muted-foreground" />}
          heading="No tutorials yet"
          subtext="Check back soon — guides and walkthroughs will appear here."
        />
      ) : (
        <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tutorials.map((t) => (
            <TutorialCard key={t.id} tutorial={t} />
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}
