// Service social : posts et likes.

import { apiRequest } from "@/lib/api/http"

export type ApiPost = {
  id: string
  author_id: string
  title?: string | null
  kind?: string | null
  tags?: string[] | null
  agent_ids?: string[] | null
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

const TIMEOUT_MS = 4000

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

export function getUserPosts(
  userId: string,
  token: string
): Promise<ApiPost[]> {
  return social(`/users/${encodeURIComponent(userId)}/posts`, token)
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

export type CreatePostRequest = {
  title: string | null
  kind: string
  content: string
  tags: string[]
  agent_ids: string[]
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
