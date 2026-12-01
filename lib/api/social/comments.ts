// Mock : commentaires des posts, en attendant GET/POST /posts/{id}/comments et DELETE /comments/{id}.

import { readMock, writeMock } from "@/lib/api/mock-storage"
import type { FeedAuthor } from "@/lib/social/types"

const STORAGE_KEY = "odin:post-comments:v1"
const CHANGE_EVENT = "odin:comments-changed"

export const MAX_COMMENT_LENGTH = 1000

export type PostComment = {
  id: string
  postId: string
  author: FeedAuthor
  content: string
  createdAt: string
}

type CommentsByPost = Record<string, PostComment[]>

function save(comments: CommentsByPost) {
  writeMock(STORAGE_KEY, comments)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function getComments(postId: string): PostComment[] {
  return readMock<CommentsByPost>(STORAGE_KEY, {})[postId] ?? []
}

export function countComments(postId: string): number {
  return getComments(postId).length
}

export function addComment(
  postId: string,
  author: FeedAuthor,
  content: string
): PostComment {
  const all = readMock<CommentsByPost>(STORAGE_KEY, {})
  const comment: PostComment = {
    id: `comment-${Date.now()}`,
    postId,
    author,
    content,
    createdAt: new Date().toISOString(),
  }
  all[postId] = [...(all[postId] ?? []), comment]
  save(all)
  return comment
}

export function deleteComment(postId: string, commentId: string) {
  const all = readMock<CommentsByPost>(STORAGE_KEY, {})
  all[postId] = (all[postId] ?? []).filter(({ id }) => id !== commentId)
  save(all)
}

export function onCommentsChange(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}
