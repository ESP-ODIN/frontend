// Service social : posts, likes, favoris et signalements.

import { apiRequest, isApiError } from "@/lib/api/http"
import type { ReportReason } from "@/lib/social/types"

export type ApiPost = {
  id: string
  author_id: string
  content: string
  media_url: string | null
  created_at: string
  updated_at: string
}

type ApiLike = {
  id: string
  post_id: string
  user_id: string
  created_at: string
}

type ApiPostBookmark = {
  id: string
  post_id: string
  user_id: string
  created_at: string
}

const TIMEOUT_MS = 4000
// Maximum accepté par l'API pour limit.
const PAGE_SIZE = 100

function social<T>(
  path: string,
  token: string,
  options?: { method?: "POST" | "DELETE"; body?: unknown }
): Promise<T> {
  return apiRequest<T>("social", path, {
    ...options,
    token,
    timeoutMs: TIMEOUT_MS,
  })
}

function page(limit: number, offset: number): string {
  return new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  }).toString()
}

export function getUserPosts(
  userId: string,
  token: string,
  limit = PAGE_SIZE,
  offset = 0
): Promise<ApiPost[]> {
  return social(
    `/users/${encodeURIComponent(userId)}/posts?${page(limit, offset)}`,
    token
  )
}

export function getMyPosts(
  token: string,
  limit = PAGE_SIZE,
  offset = 0
): Promise<ApiPost[]> {
  return social(`/profiles/me/posts?${page(limit, offset)}`, token)
}

export function getPost(postId: string, token: string): Promise<ApiPost> {
  return social(`/posts/${encodeURIComponent(postId)}`, token)
}

export function getPostLikes(
  postId: string,
  token: string
): Promise<ApiLike[]> {
  return social(`/posts/${encodeURIComponent(postId)}/likes`, token)
}

// Le service social refuse les champs inconnus : seuls content et media_url sont envoyés.
export type CreatePostRequest = {
  content: string
  media_url?: string
}

export function createPost(
  input: CreatePostRequest,
  token: string
): Promise<ApiPost> {
  return social("/posts", token, { method: "POST", body: input })
}

export function deletePost(postId: string, token: string): Promise<void> {
  return social(`/posts/${encodeURIComponent(postId)}`, token, {
    method: "DELETE",
  })
}

export function likePost(postId: string, token: string): Promise<ApiLike> {
  return social(`/posts/${encodeURIComponent(postId)}/likes`, token, {
    method: "POST",
  })
}

export function unlikePost(postId: string, token: string): Promise<void> {
  return social(`/posts/${encodeURIComponent(postId)}/likes`, token, {
    method: "DELETE",
  })
}

export async function getBookmarkedPostIds(token: string): Promise<string[]> {
  const { items } = await social<{ items: ApiPostBookmark[] | null }>(
    "/profiles/me/bookmarks?type=posts",
    token
  )
  return (items ?? []).map((item) => item.post_id)
}

// 409 : déjà en favori, l'état voulu est atteint.
export async function bookmarkPost(postId: string, token: string) {
  try {
    await social(`/posts/${encodeURIComponent(postId)}/bookmarks`, token, {
      method: "POST",
    })
  } catch (error) {
    if (!isApiError(error, 409)) throw error
  }
}

export function unbookmarkPost(postId: string, token: string): Promise<void> {
  return social(`/posts/${encodeURIComponent(postId)}/bookmarks`, token, {
    method: "DELETE",
  })
}

export function reportPost(
  postId: string,
  reason: ReportReason,
  details: string | undefined,
  token: string
): Promise<void> {
  return social(`/posts/${encodeURIComponent(postId)}/reports`, token, {
    method: "POST",
    body: { reason, ...(details ? { details } : {}) },
  })
}
