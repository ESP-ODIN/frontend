// Types du feed social.

export type PostKind = "general" | "faq" | "tutorial" | "rex" | "bug"

// saved : post enregistré qui ne vient d'aucune autre source du fil.
export type FeedReason = "mine" | "following" | "recommended" | "saved"

export type FeedAuthor = {
  id: string
  label: string
  handle?: string
  avatarUrl?: string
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
  // Commentaires et réponses ; absent quand le service ne l'a pas donné.
  commentCount?: number
  reason: FeedReason
}

export type PostComment = {
  id: string
  postId: string
  parentId: string | null
  author: FeedAuthor
  content: string
  createdAt: string
  updatedAt: string
  repliesCount: number
  replies: PostComment[]
}

export type ReportReason = "spam" | "abuse" | "other"

type FeedSource = "api" | "demo" | "signed-out"

export type FeedResult = {
  source: FeedSource
  posts: FeedPost[]
  meId: string | null
  savedIds: string[]
  notice?: string
}

export type SocialResult<T> =
  { ok: true; data: T } | { ok: false; error: string }
