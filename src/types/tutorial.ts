export interface Tutorial {
  id: string
  title: string
  slug: string
  content_type: "video" | "image" | "text"
  media_url: string | null
  body: string | null
  sort_order: number
  is_enabled: boolean
  created_at: string
  updated_at: string
}
