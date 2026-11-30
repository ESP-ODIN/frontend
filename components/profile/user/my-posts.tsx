"use client"

import { useEffect, useState } from "react"
import { Bookmark, Heart, MessageSquare, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Agent } from "@/lib/agents/types"
import { getFollowedCreators } from "@/lib/api/creator-follows"
import { loadFeedAction } from "@/lib/social/actions"
import { readSavedPosts, SAVED_POSTS_NOTE } from "@/lib/social/saved"
import type { FeedResult } from "@/lib/social/types"
import type { UserPostsResult } from "@/lib/social/user-posts"
import { ACCOUNT_ROUTES } from "@/lib/navigation/account-routes"
import { DevMark } from "@/components/dev/dev-mark"
import { FeedSkeleton } from "@/components/community/feed-skeleton"
import { UserPosts } from "@/components/profile/user/user-posts"

type View = "posts" | "liked" | "saved"

const VIEWS: { id: View; label: string; icon: LucideIcon; empty: string }[] = [
  { id: "posts", label: "Posts", icon: MessageSquare, empty: "" },
  {
    id: "liked",
    label: "Liked",
    icon: Heart,
    empty: "Posts you like in the community show up here.",
  },
  {
    id: "saved",
    label: "Saved",
    icon: Bookmark,
    empty: "Bookmark posts in the community to find them here.",
  },
]

const LIKED_POSTS_NOTE =
  "liked posts: no GET /users/{id}/likes route in the social API, they are picked from your feed (your posts, followed and recommended creators)"

type MyPostsProps = {
  posts: UserPostsResult
  mentionedAgents: Agent[]
}

/**
 * Mes posts, et d'un clic ceux que j'ai likés ou enregistrés. L'API n'a pas de route pour ces deux
 * listes : on les tire du feed (chargé seulement au premier passage sur Liked ou Saved).
 */
export function MyPosts({ posts, mentionedAgents }: MyPostsProps) {
  const [view, setView] = useState<View>("posts")
  const [feed, setFeed] = useState<FeedResult | null>(null)
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (view === "posts" || feed) return
    let cancelled = false
    ;(async () => {
      const followed = Object.keys(await getFollowedCreators())
      const result = await loadFeedAction(followed).catch((): FeedResult => ({
        source: "api",
        posts: [],
        meId: null,
        notice: "Unable to load these posts.",
      }))
      if (cancelled) return
      setSavedIds(readSavedPosts())
      setFeed(result)
    })()
    return () => {
      cancelled = true
    }
  }, [view, feed])

  const counts: Partial<Record<View, number>> = {
    posts: posts.status === "ok" ? posts.posts.length : undefined,
    liked: feed?.posts.filter((post) => post.likedByMe).length,
    saved: feed?.posts.filter((post) => savedIds.has(post.id)).length,
  }

  function listFor(current: Exclude<View, "posts">): UserPostsResult {
    if (!feed) return { status: "ok", posts: [], likesReceived: 0 }
    if (feed.source === "signed-out") return { status: "signed-out" }
    if (feed.notice && feed.posts.length === 0)
      return { status: "error", message: feed.notice }
    const selected = feed.posts.filter((post) =>
      current === "liked" ? post.likedByMe : savedIds.has(post.id)
    )
    return { status: "ok", posts: selected, likesReceived: 0 }
  }

  const active = VIEWS.find((item) => item.id === view)!

  return (
    <section aria-label="Posts" className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div
          role="tablist"
          aria-label="Posts"
          className="inline-flex gap-1 rounded-full bg-muted/10 p-1"
        >
          {VIEWS.map((item) => {
            const selected = item.id === view
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setView(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-all focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                  selected
                    ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-muted/40"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon
                  aria-hidden
                  className={cn(
                    "size-4",
                    selected && "text-primary",
                    selected && item.id !== "posts" && "fill-primary/20"
                  )}
                />
                {item.label}
                {counts[item.id] !== undefined && (
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {counts[item.id]}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {view !== "posts" && (
          <DevMark
            kind="mock"
            note={view === "liked" ? LIKED_POSTS_NOTE : SAVED_POSTS_NOTE}
          />
        )}
      </div>

      {view === "posts" ? (
        <UserPosts
          result={posts}
          isMe
          mentionedAgents={mentionedAgents}
          loginNext={ACCOUNT_ROUTES.profile}
        />
      ) : !feed ? (
        <FeedSkeleton count={2} />
      ) : (
        <UserPosts
          key={view}
          result={listFor(view)}
          isMe
          mentionedAgents={mentionedAgents}
          loginNext={ACCOUNT_ROUTES.profile}
          empty={{ icon: active.icon, message: active.empty }}
        />
      )}
    </section>
  )
}
