// Fil d'un post : le post, la zone de réponse et les commentaires.

"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, Loader2, Trash2 } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { toTag } from "@/lib/social/content"
import { withParsed, type ParsedFeedPost } from "@/lib/social/feed"
import {
  deletePostAction,
  loadPostAction,
  setPostLikeAction,
} from "@/lib/social/actions"
import {
  addComment,
  deleteComment,
  MAX_COMMENT_LENGTH,
} from "@/lib/api/social/comments"
import { readSavedPosts, writeSavedPosts } from "@/lib/api/social/saved-posts"
import { API_GAPS } from "@/lib/api/gaps"
import { formatTimeAgo } from "@/lib/format/time-ago"
import {
  commentAnchor,
  communityTagHref,
  ROUTES,
  userHref,
} from "@/lib/navigation/routes"
import { useComments } from "@/hooks/use-comments"

import { Button } from "@/components/ui/button"
import { PostCard } from "@/components/community/post-card"
import { UserAvatar } from "@/components/community/user-avatar"
import { DevMark } from "@/components/dev/dev-mark"

type Me = { id: string; label: string; handle?: string }

type PostThreadProps = {
  postId: string
  me: Me
  agents: Agent[]
}

function Comments({ postId, me }: { postId: string; me: Me }) {
  const comments = useComments(postId)
  const [draft, setDraft] = useState("")
  const content = draft.trim()
  const scrolledToHash = useRef(false)

  // Lien vers un commentaire (#comment-…), depuis une notification par exemple :
  // les commentaires arrivent après le chargement, le navigateur ne peut donc
  // pas défiler seul jusqu'à eux. Repli sur la section si le commentaire n'existe plus.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1))
    if (scrolledToHash.current || !hash.startsWith(commentAnchor(""))) return
    scrolledToHash.current = true
    const target =
      document.getElementById(hash) ?? document.getElementById("comments")
    target?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [comments])

  function send() {
    if (!content || content.length > MAX_COMMENT_LENGTH) return
    addComment(
      postId,
      { id: me.id, label: me.label, handle: me.handle, known: true },
      content
    )
    setDraft("")
  }

  return (
    <section id="comments" className="flex scroll-mt-28 flex-col gap-4">
      <h2 className="flex items-center gap-2 font-semibold text-foreground">
        {comments.length} comment{comments.length === 1 ? "" : "s"}
        <DevMark kind="mock" note={API_GAPS.social.comments} />
      </h2>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
        className="flex flex-col gap-3 rounded-2xl border border-muted/30 bg-background-100 p-4"
      >
        <div className="flex gap-3">
          <UserAvatar seed={me.id} label={me.label} />
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey))
                send()
            }}
            placeholder="Write a reply…"
            aria-label="Write a reply"
            rows={3}
            maxLength={MAX_COMMENT_LENGTH}
            className="min-h-20 flex-1 resize-y bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center justify-end gap-3">
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {draft.length}/{MAX_COMMENT_LENGTH}
          </span>
          <Button type="submit" size="sm" disabled={!content}>
            Reply
          </Button>
        </div>
      </form>

      {comments.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-muted/40 px-4 py-8 text-center text-sm text-muted-foreground">
          No reply yet. Start the conversation.
        </p>
      ) : (
        <ol className="flex flex-col divide-y divide-muted/20 rounded-2xl border border-muted/30 bg-background-100">
          {comments.map((comment) => (
            <li
              key={comment.id}
              id={commentAnchor(comment.id)}
              className="group flex scroll-mt-28 gap-3 p-4 transition-colors target:bg-primary/5"
            >
              <Link href={userHref(comment.author.id)} className="shrink-0">
                <UserAvatar
                  seed={comment.author.id}
                  label={comment.author.label}
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  <Link
                    href={userHref(comment.author.id)}
                    className="font-semibold text-foreground hover:underline"
                  >
                    {comment.author.label}
                  </Link>
                  <time
                    dateTime={comment.createdAt}
                    className="font-mono text-xs text-muted-foreground"
                  >
                    {formatTimeAgo(comment.createdAt)}
                  </time>
                </p>
                <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-line text-foreground/90">
                  {comment.content}
                </p>
              </div>
              {comment.author.id === me.id && (
                <button
                  type="button"
                  aria-label="Delete this reply"
                  onClick={() => deleteComment(postId, comment.id)}
                  className="self-start rounded-md p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive focus-visible:opacity-100"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export function PostThread({ postId, me, agents }: PostThreadProps) {
  const router = useRouter()
  const [post, setPost] = useState<ParsedFeedPost | null>(null)
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedChoice, setSavedChoice] = useState<boolean | null>(null)
  const saved = savedChoice ?? (post ? readSavedPosts().has(postId) : false)

  const agentsByTag = useMemo(
    () => new Map(agents.map((agent) => [toTag(agent.name), agent])),
    [agents]
  )

  useEffect(() => {
    let cancelled = false
    loadPostAction(postId).then((result) => {
      if (cancelled) return
      if (!result.ok) {
        setError(result.error)
        return
      }
      setPost(withParsed([result.data.post])[0])
      setDemo(result.data.demo)
    })
    return () => {
      cancelled = true
    }
  }, [postId])

  async function toggleLike(current: ParsedFeedPost) {
    const liked = !current.likedByMe
    const apply = (value: boolean) =>
      setPost((item) =>
        item
          ? {
              ...item,
              likedByMe: value,
              likeCount: Math.max(0, item.likeCount + (value ? 1 : -1)),
            }
          : item
      )
    apply(liked)
    if (demo) return
    const response = await setPostLikeAction(current.id, liked)
    if (!response.ok) {
      apply(!liked)
      setError(response.error)
    }
  }

  function toggleSave() {
    const ids = readSavedPosts()
    if (ids.has(postId)) ids.delete(postId)
    else ids.add(postId)
    writeSavedPosts(ids)
    setSavedChoice(ids.has(postId))
  }

  async function remove(): Promise<boolean> {
    if (!demo) {
      const response = await deletePostAction(postId)
      if (!response.ok) {
        setError(response.error)
        return false
      }
    }
    router.push(ROUTES.community)
    return true
  }

  return (
    <>
      <Link
        href={ROUTES.community}
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to the feed
      </Link>

      {error && !post ? (
        <p className="rounded-2xl border border-dashed border-muted/40 px-4 py-12 text-center text-muted-foreground">
          {error}
        </p>
      ) : !post ? (
        <p className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading the post…
        </p>
      ) : (
        <>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <PostCard
            post={post}
            viewerId={me.id}
            isMine={post.author.id === me.id || post.reason === "mine"}
            saved={saved}
            standalone
            agentsByTag={agentsByTag}
            onLike={toggleLike}
            onToggleSave={toggleSave}
            onDelete={remove}
            onTagClick={(tag) => router.push(communityTagHref(tag))}
          />
          <Comments postId={postId} me={me} />
        </>
      )}
    </>
  )
}
