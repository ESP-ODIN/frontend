"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogIn, MessageSquare, PenLine, TriangleAlert } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { toTag } from "@/lib/social/content"
import { withParsed, type ParsedFeedPost } from "@/lib/social/feed"
import { readSavedPosts, writeSavedPosts } from "@/lib/social/saved"
import { deletePostAction, setPostLikeAction } from "@/lib/social/actions"
import type { FeedPost } from "@/lib/social/types"
import type { UserPostsResult } from "@/lib/social/user-posts"
import { Button } from "@/components/ui/button"
import { PostCard } from "@/components/community/post-card"

type UserPostsProps = {
  result: UserPostsResult
  isMe: boolean
  /** Agents cités en hashtag dans ces posts. */
  mentionedAgents: Agent[]
  /** Page courante, pour revenir après connexion. */
  loginNext: string
  /** Remplace l'état vide par défaut (« No post yet. »), pour les posts likés ou enregistrés. */
  empty?: { icon: typeof MessageSquare; message: string }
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

/** Historique des posts d'un profil, avec les mêmes cartes (likes, save, suppression) que le feed. */
export function UserPosts({
  result,
  isMe,
  mentionedAgents,
  loginNext,
  empty,
}: UserPostsProps) {
  const router = useRouter()
  const [posts, setPosts] = useState<FeedPost[]>(
    result.status === "ok" ? result.posts : []
  )
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [error, setError] = useState<string | null>(null)

  useEffect(() => setSavedIds(readSavedPosts()), [])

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
        <Button
          variant="outline"
          render={
            <Link href={`/login?next=${encodeURIComponent(loginNext)}`} />
          }
        >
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
          <Button variant="outline" render={<Link href="/community" />}>
            <PenLine /> Write a first post
          </Button>
        )}
      </EmptyState>
    )
  }

  function toggleSave(postId: string) {
    setSavedIds((current) => {
      const next = new Set(current)
      if (next.has(postId)) next.delete(postId)
      else next.add(postId)
      writeSavedPosts(next)
      return next
    })
  }

  async function toggleLike(post: ParsedFeedPost) {
    const liked = !post.likedByMe
    const apply = (value: boolean) =>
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
              post={post}
              isMine={post.reason === "mine"}
              saved={savedIds.has(post.id)}
              highlighted={false}
              agentsByTag={agentsByTag}
              onLike={toggleLike}
              onToggleSave={toggleSave}
              onDelete={removePost}
              onTagClick={() => router.push("/community")}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
