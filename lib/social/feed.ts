// Onglets, filtres et tri du feed.

import {
  kindFromTag,
  parsePost,
  parsePostFields,
  type ParsedPost,
} from "@/lib/social/content"
import type { FeedPost, PostKind } from "@/lib/social/types"

export type FeedTab = "for-you" | "following" | "saved"

export const FEED_TABS: { id: FeedTab; label: string; description: string }[] =
  [
    {
      id: "for-you",
      label: "For you",
      description: "People you follow and creators we think you'll like",
    },
    {
      id: "following",
      label: "Following",
      description: "Only people you follow, newest first",
    },
    { id: "saved", label: "Saved", description: "Posts you bookmarked" },
  ]

const HOUR = 60 * 60 * 1000

export type ParsedFeedPost = FeedPost & { parsed: ParsedPost }

export function parseFeedPost(post: FeedPost): ParsedPost {
  return post.fields
    ? parsePostFields(post.content, post.fields)
    : parsePost(post.content)
}

export function withParsed(posts: FeedPost[]): ParsedFeedPost[] {
  return posts.map((post) => ({ ...post, parsed: parseFeedPost(post) }))
}

function forYouScore(post: FeedPost, now: number): number {
  const ageHours = Math.max(
    0,
    (now - new Date(post.createdAt).getTime()) / HOUR
  )
  const boost = post.reason === "following" ? 6 : post.reason === "mine" ? 3 : 0
  return (post.likeCount + boost + 1) / Math.pow(ageHours + 2, 1.3)
}

type FeedFilters = {
  tab: FeedTab
  kind: PostKind | null
  tag: string | null
  query: string
  savedIds: Set<string>
}

export function filterFeed(
  posts: ParsedFeedPost[],
  filters: FeedFilters
): ParsedFeedPost[] {
  const now = Date.now()
  const query = filters.query.trim().toLowerCase()

  let result = posts.filter((post) => {
    if (filters.tab === "following" && post.reason !== "following") return false
    // Un post seulement enregistré (personne hors du fil) n'apparaît que dans Saved.
    if (filters.tab === "for-you" && post.reason === "saved") return false
    if (filters.tab === "saved" && !filters.savedIds.has(post.id)) return false
    if (filters.kind && post.parsed.kind !== filters.kind) return false
    if (filters.tag && !post.parsed.tags.includes(filters.tag)) return false
    if (
      query &&
      !`${post.content} ${post.author.label} ${post.author.handle ?? ""}`
        .toLowerCase()
        .includes(query)
    )
      return false
    return true
  })

  if (filters.tab === "for-you") {
    result = [...result].sort(
      (a, b) => forYouScore(b, now) - forYouScore(a, now)
    )
  } else {
    result = [...result].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
  return result
}

export function popularTags(
  posts: ParsedFeedPost[],
  limit = 12
): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.parsed.tags) {
      if (!kindFromTag(tag)) counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit)
}

const DAY = 24 * HOUR
const TREND_WINDOW_MS = 7 * DAY

export type TrendDirection = "up" | "down" | "flat"

export type TagStat = {
  tag: string
  count: number
  share: number
  recent: number
  previous: number
  trend: TrendDirection
}

export function tagStats(
  posts: ParsedFeedPost[],
  {
    limit,
    include = () => true,
    now = Date.now(),
  }: { limit: number; include?: (tag: string) => boolean; now?: number }
): TagStat[] {
  if (posts.length === 0) return []
  const stats = new Map<
    string,
    { count: number; recent: number; previous: number }
  >()

  for (const post of posts) {
    const age = now - new Date(post.createdAt).getTime()
    for (const tag of post.parsed.tags) {
      if (!include(tag)) continue
      const stat = stats.get(tag) ?? { count: 0, recent: 0, previous: 0 }
      stat.count++
      if (age < TREND_WINDOW_MS) stat.recent++
      else if (age < 2 * TREND_WINDOW_MS) stat.previous++
      stats.set(tag, stat)
    }
  }

  return [...stats.entries()]
    .map(([tag, stat]) => ({
      tag,
      ...stat,
      share: stat.count / posts.length,
      trend: (stat.recent > stat.previous
        ? "up"
        : stat.recent < stat.previous
          ? "down"
          : "flat") as TrendDirection,
    }))
    .sort(
      (a, b) =>
        b.count - a.count || b.recent - a.recent || a.tag.localeCompare(b.tag)
    )
    .slice(0, limit)
}

export function formatShare(share: number): string {
  return share > 0 && share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`
}
