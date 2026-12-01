// Types du feed social.

export type PostKind = "general" | "faq" | "tutorial" | "rex" | "bug"

export type FeedReason = "mine" | "following" | "recommended"

export type FeedAuthor = {
  id: string
  label: string
  handle?: string
  known: boolean
}

export type PostFields = {
  title: string | null
  kind: PostKind
  tags: string[]
  agents: string[]
}

export type PostDraft = PostFields & {
  content: string
  mediaUrl?: string
}

export type FeedPost = {
  id: string
  author: FeedAuthor
  content: string
  fields?: PostFields
  mediaUrl: string | null
  createdAt: string
  likeCount: number
  likedByMe: boolean
  reason: FeedReason
}

type FeedSource = "api" | "demo" | "signed-out"

export type FeedResult = {
  source: FeedSource
  posts: FeedPost[]
  meId: string | null
  notice?: string
}

export type SocialResult<T> =
  { ok: true; data: T } | { ok: false; error: string }
