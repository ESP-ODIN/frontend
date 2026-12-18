// Mes posts, likés et enregistrés.

"use client"

import { useEffect, useMemo, useState } from "react"
import { Bookmark, Heart, MessageSquare, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Agent } from "@/lib/agents/types"
import { getFollowingIds } from "@/lib/api/social/follows"
import { loadFeedAction } from "@/lib/social/actions"
import type { FeedPost, FeedResult } from "@/lib/social/types"
import type { UserPostsResult } from "@/lib/social/user-posts"
import { ACCOUNT_ROUTES } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"
import { FeedSkeleton } from "@/components/shared/social/post/feed-skeleton"
import { UserPosts } from "@/components/shared/social/post/user-posts"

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

type MyPostsProps = {
  viewerId: string
  posts: UserPostsResult
  mentionedAgents: Agent[]
}

const FEED_ERROR: FeedResult = {
  source: "api",
  posts: [],
  meId: null,
  savedIds: [],
  notice: "Unable to load these posts.",
}

// Derniers compteurs connus, affichés tout de suite au retour sur la page
// pendant que les vrais se chargent.
type CachedCounts = { liked?: number; saved?: number }
const COUNTS_KEY = "odin:profile-tab-counts:v1"

function readCachedCounts(viewerId: string): CachedCounts {
  try {
    const all = JSON.parse(sessionStorage.getItem(COUNTS_KEY) ?? "{}")
    return all[viewerId] ?? {}
  } catch {
    return {}
  }
}

function writeCachedCounts(viewerId: string, counts: CachedCounts) {
  try {
    sessionStorage.setItem(COUNTS_KEY, JSON.stringify({ [viewerId]: counts }))
  } catch {}
}

function setLike(post: FeedPost, liked: boolean): FeedPost {
  if (post.likedByMe === liked) return post
  return {
    ...post,
    likedByMe: liked,
    likeCount: Math.max(0, post.likeCount + (liked ? 1 : -1)),
  }
}

export function MyPosts({ viewerId, posts, mentionedAgents }: MyPostsProps) {
  const [view, setView] = useState<View>("posts")
  // Une seule copie des posts pour les trois onglets : un like ou un
  // enregistrement fait dans l'un se voit tout de suite dans les autres.
  const [myPosts, setMyPosts] = useState<FeedPost[]>(
    posts.status === "ok" ? posts.posts : []
  )
  const [feed, setFeed] = useState<FeedResult | null>(null)
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(posts.status === "ok" ? posts.savedIds : [])
  )

  const [cachedCounts, setCachedCounts] = useState<CachedCounts>({})

  // Chargé dès l'arrivée, pour afficher les compteurs des onglets.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setCachedCounts(readCachedCounts(viewerId))
      const followed = await getFollowingIds()
      const result = await loadFeedAction(followed).catch(() => FEED_ERROR)
      if (cancelled) return
      if (result.source === "api") setSavedIds(new Set(result.savedIds))
      setFeed(result)
    })()
    return () => {
      cancelled = true
    }
  }, [viewerId])

  function changeLike(postId: string, liked: boolean) {
    const update = (list: FeedPost[]) =>
      list.map((post) => (post.id === postId ? setLike(post, liked) : post))
    setMyPosts(update)
    setFeed(
      (current) => current && { ...current, posts: update(current.posts) }
    )
  }

  // Mes posts d'abord (état le plus récent), puis ceux du feed.
  const known = useMemo(() => {
    const byId = new Map<string, FeedPost>()
    for (const post of [...myPosts, ...(feed?.posts ?? [])])
      if (!byId.has(post.id)) byId.set(post.id, post)
    return [...byId.values()]
  }, [myPosts, feed])

  // Les favoris sont passés à part (savedIds) : la liste ne change pas quand on en ajoute un.
  const postsResult = useMemo<UserPostsResult>(
    () =>
      posts.status === "ok"
        ? { status: "ok", posts: myPosts, savedIds: [] }
        : posts,
    [posts, myPosts]
  )

  const lists = useMemo(() => {
    const listFor = (current: "liked" | "saved"): UserPostsResult | null => {
      if (!feed) return null
      if (feed.source === "signed-out") return { status: "signed-out" }
      if (feed.notice && known.length === 0)
        return { status: "error", message: feed.notice }
      return {
        status: "ok",
        posts: known.filter((post) =>
          current === "liked" ? post.likedByMe : savedIds.has(post.id)
        ),
        savedIds: [...savedIds],
      }
    }
    return { liked: listFor("liked"), saved: listFor("saved") }
  }, [feed, known, savedIds])

  const countOf = (result: UserPostsResult | null) =>
    result?.status === "ok" ? result.posts.length : undefined
  const counts: Partial<Record<View, number>> = {
    posts: countOf(postsResult),
    liked: feed ? countOf(lists.liked) : cachedCounts.liked,
    saved: feed ? countOf(lists.saved) : cachedCounts.saved,
  }

  useEffect(() => {
    if (!feed) return
    writeCachedCounts(viewerId, {
      liked: countOf(lists.liked),
      saved: countOf(lists.saved),
    })
  }, [feed, lists, viewerId])
  const current = view === "posts" ? postsResult : lists[view]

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
                {counts[item.id] !== undefined ? (
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {counts[item.id]}
                  </span>
                ) : (
                  item.id !== "posts" &&
                  !feed && (
                    // Garde la place du compteur pendant le chargement.
                    <span
                      aria-hidden
                      className="h-3 w-2.5 animate-pulse rounded-sm bg-muted/30"
                    />
                  )
                )}
              </button>
            )
          })}
        </div>
        {view === "liked" && (
          <DevMark kind="missing" note={API_GAPS.social.likedPosts} />
        )}
      </div>

      {!current ? (
        <FeedSkeleton count={2} />
      ) : (
        <UserPosts
          key={view}
          result={current}
          isMe
          viewerId={viewerId}
          mentionedAgents={mentionedAgents}
          loginNext={ACCOUNT_ROUTES.profile}
          empty={
            view === "posts"
              ? undefined
              : { icon: active.icon, message: active.empty }
          }
          onLikeChange={changeLike}
          savedIds={savedIds}
          onSavedChange={setSavedIds}
        />
      )}
    </section>
  )
}
