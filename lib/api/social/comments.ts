// Service social : commentaires d'un post, réponses, modification, suppression et signalement.

import { apiRequest } from "@/lib/api/http"
import type { ReportReason } from "@/lib/social/types"

export type ApiComment = {
  id: string
  post_id: string
  author_id: string
  content: string
  created_at: string
  updated_at: string
  parent_id: string | null
  replies_count?: number
}

const TIMEOUT_MS = 4000
const PAGE_SIZE = 100

function social<T>(
  path: string,
  token: string,
  options?: { method?: "POST" | "PATCH" | "DELETE"; body?: unknown }
): Promise<T> {
  return apiRequest<T>("social", path, {
    ...options,
    token,
    timeoutMs: TIMEOUT_MS,
  })
}

function commentsPath(postId: string, commentId?: string): string {
  const base = `/posts/${encodeURIComponent(postId)}/comments`
  return commentId ? `${base}/${encodeURIComponent(commentId)}` : base
}

// Commentaires de premier niveau, du plus ancien au plus récent, avec leur nombre de réponses.
export async function getPostComments(
  postId: string,
  token: string
): Promise<ApiComment[]> {
  const comments = await social<ApiComment[] | null>(
    `${commentsPath(postId)}?limit=${PAGE_SIZE}`,
    token
  )
  return comments ?? []
}

export async function getCommentReplies(
  postId: string,
  commentId: string,
  token: string
): Promise<ApiComment[]> {
  const replies = await social<ApiComment[] | null>(
    `${commentsPath(postId, commentId)}/replies?limit=${PAGE_SIZE}`,
    token
  )
  return replies ?? []
}

export function createComment(
  postId: string,
  content: string,
  token: string,
  parentId?: string
): Promise<ApiComment> {
  const path = parentId
    ? `${commentsPath(postId, parentId)}/replies`
    : commentsPath(postId)
  return social(path, token, { method: "POST", body: { content } })
}

export function updateComment(
  postId: string,
  commentId: string,
  content: string,
  token: string
): Promise<ApiComment> {
  return social(commentsPath(postId, commentId), token, {
    method: "PATCH",
    body: { content },
  })
}

// L'auteur du commentaire ou celui du post peut supprimer ; les réponses partent avec.
export function deleteComment(
  postId: string,
  commentId: string,
  token: string
): Promise<void> {
  return social(commentsPath(postId, commentId), token, { method: "DELETE" })
}

export function reportComment(
  postId: string,
  commentId: string,
  reason: ReportReason,
  details: string | undefined,
  token: string
): Promise<void> {
  return social(`${commentsPath(postId, commentId)}/reports`, token, {
    method: "POST",
    body: { reason, ...(details ? { details } : {}) },
  })
}
