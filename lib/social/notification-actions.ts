// Actions serveur des notifications : liste enrichie (auteur, post, extrait), nombre de non lues, lecture.

"use server"

import { ApiUnavailableError, isApiError } from "@/lib/api/http"
import {
  getCommentReplies,
  getPostComments,
  type ApiComment,
} from "@/lib/api/social/comments"
import {
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  NOTIFICATIONS_PAGE_SIZE,
  parseNotificationPayload,
  type ApiNotification,
} from "@/lib/api/social/notifications"
import { getPost } from "@/lib/api/social/posts"
import { getSessionAccount, getSessionToken } from "@/lib/auth/session"
import { resolveAuthors } from "@/lib/profiles/authors"
import { parsePost } from "@/lib/social/content"
import type { AppNotification } from "@/lib/social/notifications"
import type { SocialResult } from "@/lib/social/types"

export type NotificationsPage = {
  items: AppNotification[]
  unread: number
  // Position de la page suivante dans l'API, null quand tout est chargé.
  nextOffset: number | null
}

const SIGNED_OUT = "Sign in to see your notifications."
const TITLE_LENGTH = 60
// Mes commentaires dont on parcourt les réponses pour retrouver celle qui a notifié.
const MAX_PARENTS = 10

function notificationError(error: unknown, fallback: string): string {
  if (error instanceof ApiUnavailableError)
    return "The community service is unreachable right now."
  if (isApiError(error, 401))
    return "Your session has expired. Please sign in again."
  if (isApiError(error, 404)) return "This notification doesn't exist anymore."
  return fallback
}

type CommentPayload = { postId: string; commentId: string; authorId: string }

function commentPayload(notification: ApiNotification): CommentPayload | null {
  if (notification.type !== "comment") return null
  const { post_id, comment_id, author_id } =
    parseNotificationPayload(notification)
  if (
    typeof post_id !== "string" ||
    typeof comment_id !== "string" ||
    typeof author_id !== "string"
  )
    return null
  return { postId: post_id, commentId: comment_id, authorId: author_id }
}

function postTitle(content: string): string {
  const { title, body } = parsePost(content)
  const text = title ?? body.split("\n").find((line) => line.trim()) ?? ""
  const line = text.trim() || "your post"
  return line.length > TITLE_LENGTH
    ? `${line.slice(0, TITLE_LENGTH - 1)}…`
    : line
}

type FoundComment = { excerpt: string; reply: boolean }

type PostContext = {
  title: string | null
  authorId: string | null
  comments: Map<string, FoundComment>
}

// Le post visé et les commentaires cités. Pour une réponse, c'est l'auteur du
// commentaire parent que l'API prévient : on cherche donc parmi les réponses à
// mes propres commentaires.
async function loadPostContext(
  postId: string,
  commentIds: string[],
  meId: string,
  token: string
): Promise<PostContext> {
  const [post, comments] = await Promise.all([
    getPost(postId, token).catch(() => null),
    getPostComments(postId, token).catch((): ApiComment[] => []),
  ])
  const found = new Map<string, FoundComment>(
    comments.map((comment) => [
      comment.id,
      { excerpt: comment.content, reply: false },
    ])
  )

  if (commentIds.some((id) => !found.has(id))) {
    const parents = comments
      .filter(
        (comment) =>
          comment.author_id === meId && (comment.replies_count ?? 0) > 0
      )
      .slice(-MAX_PARENTS)
    const replies = await Promise.all(
      parents.map((parent) =>
        getCommentReplies(postId, parent.id, token).catch(
          (): ApiComment[] => []
        )
      )
    )
    for (const reply of replies.flat())
      found.set(reply.id, { excerpt: reply.content, reply: true })
  }

  return {
    title: post ? postTitle(post.content) : null,
    authorId: post?.author_id ?? null,
    comments: found,
  }
}

async function toNotifications(
  notifications: ApiNotification[],
  meId: string,
  token: string
): Promise<AppNotification[]> {
  const entries = notifications.flatMap((notification) => {
    const payload = commentPayload(notification)
    return payload ? [{ notification, payload }] : []
  })

  const commentsByPost = new Map<string, string[]>()
  for (const { payload } of entries)
    commentsByPost.set(payload.postId, [
      ...(commentsByPost.get(payload.postId) ?? []),
      payload.commentId,
    ])

  const [authors, contexts] = await Promise.all([
    resolveAuthors(entries.map(({ payload }) => payload.authorId)),
    Promise.all(
      [...commentsByPost].map(
        async ([postId, commentIds]) =>
          [
            postId,
            await loadPostContext(postId, commentIds, meId, token),
          ] as const
      )
    ).then((pairs) => new Map(pairs)),
  ])

  return entries.map(({ notification, payload }): AppNotification => {
    const author = authors.get(payload.authorId)
    const context = contexts.get(payload.postId)
    const comment = context?.comments.get(payload.commentId)
    return {
      id: notification.id,
      kind: "comment",
      actor: {
        id: payload.authorId,
        label: author?.label ?? "Someone",
        avatarUrl: author?.avatarUrl,
      },
      createdAt: notification.created_at ?? new Date(0).toISOString(),
      read: notification.is_read,
      post: { id: payload.postId, title: context?.title ?? null },
      comment: { id: payload.commentId, excerpt: comment?.excerpt },
      // Commentaire introuvable : sur le post de quelqu'un d'autre, ce ne peut être qu'une réponse.
      reply:
        comment?.reply ??
        (context?.authorId != null && context.authorId !== meId),
    }
  })
}

export async function loadNotificationsAction(
  offset = 0
): Promise<SocialResult<NotificationsPage>> {
  const [account, token] = await Promise.all([
    getSessionAccount(),
    getSessionToken(),
  ])
  if (!account || !token) return { ok: false, error: SIGNED_OUT }
  try {
    const page = await getMyNotifications(token, { offset })
    return {
      ok: true,
      data: {
        items: await toNotifications(page.notifications, account.id, token),
        unread: page.unreadCount,
        nextOffset:
          page.notifications.length === NOTIFICATIONS_PAGE_SIZE
            ? offset + NOTIFICATIONS_PAGE_SIZE
            : null,
      },
    }
  } catch (error) {
    return {
      ok: false,
      error: notificationError(error, "Unable to load your notifications."),
    }
  }
}

// null : personne connectée ou service social injoignable.
export async function loadUnreadCountAction(): Promise<number | null> {
  const token = await getSessionToken()
  if (!token) return null
  return getUnreadNotificationCount(token).catch(() => null)
}

export async function markNotificationReadAction(
  notificationId: string
): Promise<SocialResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SIGNED_OUT }
  try {
    await markNotificationRead(notificationId, token)
    return { ok: true, data: null }
  } catch (error) {
    return {
      ok: false,
      error: notificationError(error, "Unable to mark it as read."),
    }
  }
}

export async function markAllNotificationsReadAction(): Promise<
  SocialResult<null>
> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SIGNED_OUT }
  try {
    await markAllNotificationsRead(token)
    return { ok: true, data: null }
  } catch (error) {
    return {
      ok: false,
      error: notificationError(error, "Unable to mark them as read."),
    }
  }
}
