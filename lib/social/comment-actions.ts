// Actions serveur des commentaires : lecture avec réponses et auteurs, ajout, modification, suppression, signalement.

"use server"

import {
  createComment,
  deleteComment,
  getCommentReplies,
  getPostComments,
  reportComment,
  updateComment,
  type ApiComment,
} from "@/lib/api/social/comments"
import { ApiUnavailableError, isApiError } from "@/lib/api/http"
import { MAX_COMMENT_LENGTH } from "@/lib/social/content"
import { getSessionToken } from "@/lib/auth/session"
import { resolveAuthors } from "@/lib/profiles/authors"
import type {
  FeedAuthor,
  PostComment,
  ReportReason,
  SocialResult,
} from "@/lib/social/types"

const SIGNED_OUT = "Sign in to join the conversation."

function commentError(error: unknown, fallback: string): string {
  if (error instanceof ApiUnavailableError)
    return "The community service is unreachable right now."
  if (isApiError(error, 401))
    return "Your session has expired. Please sign in again."
  if (isApiError(error, 403)) return "You can't do that on this comment."
  if (isApiError(error, 404))
    return "This comment or post doesn't exist anymore."
  if (isApiError(error, 409)) return "You already reported this comment."
  return fallback
}

function toComment(
  comment: ApiComment,
  authors: Map<string, FeedAuthor>,
  replies: PostComment[] = []
): PostComment {
  return {
    id: comment.id,
    postId: comment.post_id,
    parentId: comment.parent_id,
    author: authors.get(comment.author_id)!,
    content: comment.content,
    createdAt: comment.created_at,
    updatedAt: comment.updated_at,
    repliesCount: comment.replies_count ?? replies.length,
    replies,
  }
}

function checkContent(content: string): string | null {
  const text = content.trim()
  if (!text) return "Write something before sending."
  if (text.length > MAX_COMMENT_LENGTH)
    return `Comments are limited to ${MAX_COMMENT_LENGTH} characters.`
  return null
}

export async function loadCommentsAction(
  postId: string
): Promise<SocialResult<PostComment[]>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SIGNED_OUT }
  try {
    const comments = await getPostComments(postId, token)
    const replies = await Promise.all(
      comments.map((comment) =>
        comment.replies_count
          ? getCommentReplies(postId, comment.id, token).catch(() => [])
          : Promise.resolve([] as ApiComment[])
      )
    )
    const authors = await resolveAuthors(
      [...comments, ...replies.flat()].map((comment) => comment.author_id)
    )
    return {
      ok: true,
      data: comments.map((comment, i) =>
        toComment(
          comment,
          authors,
          replies[i].map((reply) => toComment(reply, authors))
        )
      ),
    }
  } catch (error) {
    return {
      ok: false,
      error: commentError(error, "Comments couldn't be loaded."),
    }
  }
}

// parentId : réponse à un commentaire de premier niveau.
export async function addCommentAction(
  postId: string,
  content: string,
  parentId?: string
): Promise<SocialResult<PostComment>> {
  const invalid = checkContent(content)
  if (invalid) return { ok: false, error: invalid }
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SIGNED_OUT }
  try {
    const comment = await createComment(postId, content.trim(), token, parentId)
    const authors = await resolveAuthors([comment.author_id])
    return { ok: true, data: toComment(comment, authors) }
  } catch (error) {
    return {
      ok: false,
      error: commentError(error, "Your comment couldn't be sent."),
    }
  }
}

export async function editCommentAction(
  postId: string,
  commentId: string,
  content: string
): Promise<SocialResult<{ content: string; updatedAt: string }>> {
  const invalid = checkContent(content)
  if (invalid) return { ok: false, error: invalid }
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SIGNED_OUT }
  try {
    const comment = await updateComment(
      postId,
      commentId,
      content.trim(),
      token
    )
    return {
      ok: true,
      data: { content: comment.content, updatedAt: comment.updated_at },
    }
  } catch (error) {
    return {
      ok: false,
      error: commentError(error, "Your comment couldn't be edited."),
    }
  }
}

export async function deleteCommentAction(
  postId: string,
  commentId: string
): Promise<SocialResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SIGNED_OUT }
  try {
    await deleteComment(postId, commentId, token)
    return { ok: true, data: null }
  } catch (error) {
    if (isApiError(error, 404)) return { ok: true, data: null }
    return {
      ok: false,
      error: commentError(error, "This comment couldn't be deleted."),
    }
  }
}

export async function reportCommentAction(
  postId: string,
  commentId: string,
  reason: ReportReason,
  details?: string
): Promise<SocialResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: SIGNED_OUT }
  try {
    await reportComment(
      postId,
      commentId,
      reason,
      details?.trim() || undefined,
      token
    )
    return { ok: true, data: null }
  } catch (error) {
    return {
      ok: false,
      error: commentError(error, "The report couldn't be sent."),
    }
  }
}
