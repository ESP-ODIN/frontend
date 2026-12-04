// Liste des posts d'un profil.

"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogIn, MessageSquare, PenLine, TriangleAlert } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { toTag } from "@/lib/social/content"
import { withParsed, type ParsedFeedPost } from "@/lib/social/feed"
import { readSavedPosts, writeSavedPosts } from "@/lib/api/social/saved-posts"
import { deletePostAction, setPostLikeAction } from "@/lib/social/actions"
import type { FeedPost } from "@/lib/social/types"
import type { UserPostsResult } from "@/lib/social/user-posts"
import { ROUTES, loginHref } from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { PostCard } from "@/components/shared/social/post/post-card"

type UserPostsProps = {
  result: UserPostsResult
  isMe: boolean
  viewerId: string | null
  mentionedAgents: Agent[]
  loginNext: string
  empty?: { icon: typeof MessageSquare; message: string }
  // Quand le parent affiche les mêmes posts ailleurs (onglets du profil), il
  // garde l'état des likes et des enregistrements et le redonne via `result`.
  onLikeChange?: (postId: string, liked: boolean) => void
  savedIds?: Set<string>
  onSavedChange?: (savedIds: Set<string>) => void
}

function EmptyState({
  icon: Icon,
  children,
}: {
  icon: typeof MessageSquare
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-muted/50 px-6 py-14 text-center">
      <Icon aria-hidden className="size-6 text-muted-foreground" />
      {children}
    </div>
  )
}

export function UserPosts({
  result,
  isMe,
  viewerId,
  mentionedAgents,
  loginNext,
  empty,
  onLikeChange,
  savedIds: controlledSavedIds,
  onSavedChange,
}: UserPostsProps) {
  const router = useRouter()
  const [posts, setPosts] = useState<FeedPost[]>(
    result.status === "ok" ? result.posts : []
  )
  // Nouvelle liste reçue du parent : elle remplace la copie locale.
  const [source, setSource] = useState(result)
  if (source !== result) {
    setSource(result)
    setPosts(result.status === "ok" ? result.posts : [])
  }
  const [localSavedIds, setLocalSavedIds] = useState<Set<string>>(new Set())
  const savedIds = controlledSavedIds ?? localSavedIds
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!controlledSavedIds) setLocalSavedIds(readSavedPosts())
  }, [controlledSavedIds])

  const parsed = useMemo(() => withParsed(posts), [posts])
  const agentsByTag = useMemo(
    () => new Map(mentionedAgents.map((agent) => [toTag(agent.name), agent])),
    [mentionedAgents]
  )

  if (result.status === "signed-out") {
    return (
      <EmptyState icon={LogIn}>
        <p className="text-muted-foreground">
          Sign in to see what this person shares with the community.
        </p>
        <Button variant="outline" render={<Link href={loginHref(loginNext)} />}>
          Sign in
        </Button>
      </EmptyState>
    )
  }

  if (result.status === "error") {
    return (
      <EmptyState icon={TriangleAlert}>
        <p className="text-muted-foreground">{result.message}</p>
      </EmptyState>
    )
  }

  if (posts.length === 0 && empty) {
    return (
      <EmptyState icon={empty.icon}>
        <p className="text-muted-foreground">{empty.message}</p>
      </EmptyState>
    )
  }

  if (posts.length === 0) {
    return (
      <EmptyState icon={MessageSquare}>
        <p className="text-muted-foreground">
          {isMe ? "You haven't posted anything yet." : "No post yet."}
        </p>
        {isMe && (
          <Button variant="outline" render={<Link href={ROUTES.community} />}>
            <PenLine /> Write a first post
          </Button>
        )}
      </EmptyState>
    )
  }

  function toggleSave(postId: string) {
    const next = new Set(savedIds)
    if (next.has(postId)) next.delete(postId)
    else next.add(postId)
    writeSavedPosts(next)
    if (onSavedChange) onSavedChange(next)
    else setLocalSavedIds(next)
  }

  async function toggleLike(post: ParsedFeedPost) {
    const liked = !post.likedByMe
    const apply = (value: boolean) => {
      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                likedByMe: value,
                likeCount: Math.max(0, item.likeCount + (value ? 1 : -1)),
              }
            : item
        )
      )
      onLikeChange?.(post.id, value)
    }
    apply(liked)
    const response = await setPostLikeAction(post.id, liked)
    if (!response.ok) {
      apply(!liked)
      setError(response.error)
    }
  }

  async function removePost(postId: string): Promise<boolean> {
    const response = await deletePostAction(postId)
    if (!response.ok) {
      setError(response.error)
      return false
    }
    setPosts((current) => current.filter((post) => post.id !== postId))
    return true
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-4">
        {parsed.map((post) => (
          <li key={post.id}>
            <PostCard
              viewerId={viewerId}
              post={post}
              isMine={post.reason === "mine"}
              saved={savedIds.has(post.id)}
              agentsByTag={agentsByTag}
              onLike={toggleLike}
              onToggleSave={toggleSave}
              onDelete={removePost}
              onTagClick={() => router.push(ROUTES.community)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
