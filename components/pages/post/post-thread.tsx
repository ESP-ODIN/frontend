// Fil d'un post : le post, la zone de réponse et les commentaires (avec leurs réponses).

"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  ArrowLeft,
  Loader2,
  MoreHorizontal,
  Pencil,
  Reply,
  Trash2,
} from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { MAX_COMMENT_LENGTH, toTag } from "@/lib/social/content"
import { withParsed, type ParsedFeedPost } from "@/lib/social/feed"
import {
  deletePostAction,
  loadPostAction,
  setPostLikeAction,
  setPostSavedAction,
} from "@/lib/social/actions"
import {
  addCommentAction,
  deleteCommentAction,
  editCommentAction,
  loadCommentsAction,
  reportCommentAction,
} from "@/lib/social/comment-actions"
import type { PostComment } from "@/lib/social/types"
import {
  commentAnchor,
  communityTagHref,
  ROUTES,
  userHref,
} from "@/lib/navigation/routes"

import { Button } from "@/components/ui/button"
import { PostCard } from "@/components/shared/social/post/post-card"
import { UserAvatar } from "@/components/shared/social/user-avatar"
import { ReportOptions } from "@/components/shared/social/report-options"
import { TimeAgo } from "@/components/shared/display/time-ago"

type Me = { id: string; label: string; handle?: string }

type PostThreadProps = {
  postId: string
  me: Me
  agents: Agent[]
}

function countAll(comments: PostComment[]): number {
  return comments.reduce(
    (total, comment) =>
      total + 1 + Math.max(comment.repliesCount, comment.replies.length),
    0
  )
}

function CommentBox({
  me,
  placeholder,
  submitLabel,
  initial = "",
  autoFocus,
  onSubmit,
  onCancel,
}: {
  me: Me
  placeholder: string
  submitLabel: string
  initial?: string
  autoFocus?: boolean
  onSubmit: (content: string) => Promise<string | null>
  onCancel?: () => void
}) {
  const [draft, setDraft] = useState(initial)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const content = draft.trim()

  async function send() {
    if (!content || content.length > MAX_COMMENT_LENGTH || sending) return
    setSending(true)
    setError(null)
    const failure = await onSubmit(content)
    setSending(false)
    if (failure) {
      setError(failure)
      return
    }
    setDraft("")
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void send()
      }}
      className="flex flex-col gap-3 rounded-2xl border border-muted/30 bg-background-100 p-4"
    >
      <div className="flex gap-3">
        <UserAvatar seed={me.id} label={me.label} size="sm" />
        <textarea
          value={draft}
          autoFocus={autoFocus}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey))
              void send()
            if (event.key === "Escape") onCancel?.()
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          rows={2}
          maxLength={MAX_COMMENT_LENGTH}
          className="min-h-14 flex-1 resize-y bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex items-center justify-end gap-3">
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {draft.length}/{MAX_COMMENT_LENGTH}
        </span>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" disabled={!content || sending}>
          {sending ? "Sending…" : submitLabel}
        </Button>
      </div>
    </form>
  )
}

function CommentMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function close(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [open])

  return (
    <div ref={ref} className="relative self-start">
      <button
        type="button"
        aria-label="Comment options"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="rounded-md p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 aria-expanded:opacity-100"
      >
        <MoreHorizontal className="size-4" />
      </button>
      {open && (
        <div className="absolute top-7 right-0 z-20 w-56 animate-in rounded-xl border border-muted/30 bg-background-100 p-1 shadow-xl duration-150 fade-in-0 zoom-in-95">
          {children}
        </div>
      )}
    </div>
  )
}

type CommentItemProps = {
  comment: PostComment
  me: Me
  postAuthorId: string
  onReply?: () => void
  onEdited: (content: string, updatedAt: string) => void
  onDeleted: () => void
}

function CommentItem({
  comment,
  me,
  postAuthorId,
  onReply,
  onEdited,
  onDeleted,
}: CommentItemProps) {
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mine = comment.author.id === me.id
  const canDelete = mine || postAuthorId === me.id
  // Plus d'une seconde d'écart : modifié après coup.
  const edited =
    Date.parse(comment.updatedAt) - Date.parse(comment.createdAt) > 1000

  async function remove() {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    const result = await deleteCommentAction(comment.postId, comment.id)
    if (result.ok) onDeleted()
    else setError(result.error)
  }

  if (editing)
    return (
      <CommentBox
        me={me}
        placeholder="Edit your comment"
        submitLabel="Save"
        initial={comment.content}
        autoFocus
        onCancel={() => setEditing(false)}
        onSubmit={async (content) => {
          const result = await editCommentAction(
            comment.postId,
            comment.id,
            content
          )
          if (!result.ok) return result.error
          onEdited(result.data.content, result.data.updatedAt)
          setEditing(false)
          return null
        }}
      />
    )

  return (
    <div
      id={commentAnchor(comment.id)}
      className="group flex scroll-mt-28 gap-3 rounded-xl p-3 transition-colors target:bg-primary/5"
    >
      <Link href={userHref(comment.author.id)} className="shrink-0">
        <UserAvatar
          seed={comment.author.id}
          label={comment.author.label}
          imageUrl={comment.author.avatarUrl}
          size="sm"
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
          <TimeAgo
            date={comment.createdAt}
            className="font-mono text-xs text-muted-foreground"
          />
          {edited && (
            <span className="text-xs text-muted-foreground">· edited</span>
          )}
        </p>
        <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-line text-foreground/90">
          {comment.content}
        </p>
        {error && <p className="text-xs text-destructive">{error}</p>}
        {onReply && (
          <button
            type="button"
            onClick={onReply}
            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <Reply className="size-3.5" /> Reply
          </button>
        )}
      </div>
      <CommentMenu>
        {mine && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-foreground/5"
          >
            <Pencil className="size-4" /> Edit
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            onClick={remove}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="size-4" />
            {confirmDelete ? "Click to confirm" : "Delete"}
          </button>
        )}
        {!mine && (
          <ReportOptions
            onReport={async (reason) => {
              const result = await reportCommentAction(
                comment.postId,
                comment.id,
                reason
              )
              return result.ok ? null : result.error
            }}
          />
        )}
      </CommentMenu>
    </div>
  )
}

function Comments({
  postId,
  postAuthorId,
  me,
  disabled,
  onCountChange,
}: {
  postId: string
  postAuthorId: string
  me: Me
  disabled: boolean
  onCountChange: (count: number) => void
}) {
  const [comments, setComments] = useState<PostComment[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const scrolledToHash = useRef(false)

  useEffect(() => {
    if (disabled) return
    let cancelled = false
    loadCommentsAction(postId)
      .catch(() => ({
        ok: false as const,
        error: "Unable to load the comments. Please try again.",
      }))
      .then((result) => {
        if (cancelled) return
        if (result.ok) setComments(result.data)
        else setError(result.error)
      })
    return () => {
      cancelled = true
    }
  }, [postId, disabled])

  const update = useCallback(
    (change: (current: PostComment[]) => PostComment[]) =>
      setComments((current) => (current ? change(current) : current)),
    []
  )

  useEffect(() => {
    if (comments) onCountChange(countAll(comments))
  }, [comments, onCountChange])

  // Lien vers un commentaire (#comment-…), depuis une notification par exemple :
  // les commentaires arrivent après le chargement, le navigateur ne peut donc
  // pas défiler seul jusqu'à eux. Repli sur la section si le commentaire n'existe plus.
  useEffect(() => {
    if (!comments) return
    const hash = decodeURIComponent(window.location.hash.slice(1))
    if (scrolledToHash.current || !hash.startsWith(commentAnchor(""))) return
    scrolledToHash.current = true
    const target =
      document.getElementById(hash) ?? document.getElementById("comments")
    target?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [comments])

  function patch(
    id: string,
    change: (comment: PostComment) => PostComment | null
  ) {
    update((current) =>
      current.flatMap((comment) => {
        if (comment.id === id) return change(comment) ?? []
        const replies = comment.replies.flatMap(
          (reply) => (reply.id === id ? change(reply) : reply) ?? []
        )
        const removed = comment.replies.length - replies.length
        return [
          {
            ...comment,
            replies,
            repliesCount: Math.max(0, comment.repliesCount - removed),
          },
        ]
      })
    )
  }

  const total = comments ? countAll(comments) : 0

  return (
    <section id="comments" className="flex scroll-mt-28 flex-col gap-4">
      <h2 className="font-semibold text-foreground">
        {comments ? `${total} comment${total === 1 ? "" : "s"}` : "Comments"}
      </h2>

      {disabled ? (
        <p className="rounded-2xl border border-dashed border-muted/40 px-4 py-8 text-center text-sm text-muted-foreground">
          Comments are off while the community service is unreachable.
        </p>
      ) : (
        <CommentBox
          me={me}
          placeholder="Write a comment…"
          submitLabel="Comment"
          onSubmit={async (content) => {
            const result = await addCommentAction(postId, content)
            if (!result.ok) return result.error
            update((current) => [...current, result.data])
            return null
          }}
        />
      )}

      {error ? (
        <p className="rounded-2xl border border-dashed border-destructive/30 px-4 py-8 text-center text-sm text-destructive">
          {error}
        </p>
      ) : !comments ? (
        !disabled && (
          <p className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading the comments…
          </p>
        )
      ) : comments.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-muted/40 px-4 py-8 text-center text-sm text-muted-foreground">
          No comment yet. Start the conversation.
        </p>
      ) : (
        <ol className="flex flex-col divide-y divide-muted/20 rounded-2xl border border-muted/30 bg-background-100 p-1">
          {comments.map((comment) => (
            <li key={comment.id} className="flex flex-col gap-1 py-1">
              <CommentItem
                comment={comment}
                me={me}
                postAuthorId={postAuthorId}
                onReply={() =>
                  setReplyTo((current) =>
                    current === comment.id ? null : comment.id
                  )
                }
                onEdited={(content, updatedAt) =>
                  patch(comment.id, (item) => ({ ...item, content, updatedAt }))
                }
                onDeleted={() => patch(comment.id, () => null)}
              />
              {(comment.replies.length > 0 || replyTo === comment.id) && (
                <ol className="ml-8 flex flex-col gap-1 border-l border-muted/30 pl-3">
                  {comment.replies.map((reply) => (
                    <li key={reply.id}>
                      <CommentItem
                        comment={reply}
                        me={me}
                        postAuthorId={postAuthorId}
                        onEdited={(content, updatedAt) =>
                          patch(reply.id, (item) => ({
                            ...item,
                            content,
                            updatedAt,
                          }))
                        }
                        onDeleted={() => patch(reply.id, () => null)}
                      />
                    </li>
                  ))}
                  {replyTo === comment.id && (
                    <li className="py-1">
                      <CommentBox
                        me={me}
                        placeholder={`Reply to ${comment.author.label}`}
                        submitLabel="Reply"
                        autoFocus
                        onCancel={() => setReplyTo(null)}
                        onSubmit={async (content) => {
                          const result = await addCommentAction(
                            postId,
                            content,
                            comment.id
                          )
                          if (!result.ok) return result.error
                          patch(comment.id, (item) => ({
                            ...item,
                            replies: [...item.replies, result.data],
                            repliesCount: item.repliesCount + 1,
                          }))
                          setReplyTo(null)
                          return null
                        }}
                      />
                    </li>
                  )}
                </ol>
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
  const [saved, setSaved] = useState(false)

  const agentsByTag = useMemo(
    () => new Map(agents.map((agent) => [toTag(agent.name), agent])),
    [agents]
  )

  useEffect(() => {
    let cancelled = false
    loadPostAction(postId)
      .catch(() => ({
        ok: false as const,
        error: "Unable to load this post. Please try again.",
      }))
      .then((result) => {
        if (cancelled) return
        if (!result.ok) {
          setError(result.error)
          return
        }
        setPost(withParsed([result.data.post])[0])
        setDemo(result.data.demo)
        setSaved(result.data.saved)
      })
    return () => {
      cancelled = true
    }
  }, [postId])

  const setCommentCount = useCallback(
    (count: number) =>
      setPost((item) =>
        item && item.commentCount !== count
          ? { ...item, commentCount: count }
          : item
      ),
    []
  )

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

  async function toggleSave() {
    const next = !saved
    setSaved(next)
    if (demo) return
    const response = await setPostSavedAction(postId, next)
    if (!response.ok) {
      setSaved(!next)
      setError(response.error)
    }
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
          <Comments
            postId={postId}
            postAuthorId={post.author.id}
            me={me}
            disabled={demo}
            onCountChange={setCommentCount}
          />
        </>
      )}
    </>
  )
}
