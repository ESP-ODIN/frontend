// Commentaires d'un post, tenus à jour quand on en ajoute ou en supprime.

"use client"

import { useSyncExternalStore } from "react"

import {
  getComments,
  onCommentsChange,
  type PostComment,
} from "@/lib/api/social/comments"

const NO_COMMENTS: PostComment[] = []
const cache = new Map<string, { raw: string; value: PostComment[] }>()

function snapshot(postId: string): PostComment[] {
  const value = getComments(postId)
  const raw = JSON.stringify(value)
  const cached = cache.get(postId)
  if (cached?.raw === raw) return cached.value
  cache.set(postId, { raw, value })
  return value
}

export function useComments(postId: string): PostComment[] {
  return useSyncExternalStore(
    onCommentsChange,
    () => snapshot(postId),
    () => NO_COMMENTS
  )
}
