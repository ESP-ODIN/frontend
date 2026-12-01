// Mock : réactions emoji sur les posts.

import type { PostReaction } from "@/lib/social/reactions"
import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:post-reactions:v2"
const DEMO_POOL = ["👍", "🔥", "🚀", "❤️", "🎉", "😂", "🤯", "👀", "💯", "🙏"]

type MyReactions = Record<string, string[]>

function demoReactions(postId: string): Map<string, number> {
  const counts = new Map<string, number>()
  if (!postId.startsWith("demo-")) return counts
  let seed = [...postId].reduce(
    (acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0,
    7
  )
  const next = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32
  const kinds = 1 + Math.floor(next() * 4)
  for (let i = 0; i < kinds; i++) {
    const emoji = DEMO_POOL[Math.floor(next() * DEMO_POOL.length)]
    counts.set(emoji, (counts.get(emoji) ?? 0) + 1 + Math.floor(next() * 12))
  }
  return counts
}

function merge(postId: string, mine: string[]): PostReaction[] {
  const others = demoReactions(postId)
  const emojis = [...new Set([...others.keys(), ...mine])]
  return emojis.map((emoji) => {
    const reactedByMe = mine.includes(emoji)
    return {
      emoji,
      reactedByMe,
      count: (others.get(emoji) ?? 0) + (reactedByMe ? 1 : 0),
    }
  })
}

export function loadReactions(postId: string): PostReaction[] {
  return merge(postId, readMock<MyReactions>(STORAGE_KEY, {})[postId] ?? [])
}

export function toggleReaction(postId: string, emoji: string): PostReaction[] {
  const all = readMock<MyReactions>(STORAGE_KEY, {})
  const mine = all[postId] ?? []
  const next = mine.includes(emoji)
    ? mine.filter((item) => item !== emoji)
    : [...mine, emoji]
  if (next.length) all[postId] = next
  else delete all[postId]
  writeMock(STORAGE_KEY, all)
  return merge(postId, next)
}
