// Mock : avis sur les agents (note et commentaire), en attendant une route d'avis dans l'API marketplace.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:agent-reviews:v1"
const CHANGE_EVENT = "odin:reviews-changed"

export type AgentReview = {
  id: string
  agentId: string
  authorId: string
  authorLabel: string
  rating: number
  text: string
  createdAt: string
}

type ReviewsByAgent = Record<string, AgentReview[]>

export async function getAgentReviews(agentId: string): Promise<AgentReview[]> {
  const reviews = readMock<ReviewsByAgent>(STORAGE_KEY, {})[agentId] ?? []
  return [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function readReviewSummary(agentId: string): {
  rating: number
  count: number
} {
  const reviews = readMock<ReviewsByAgent>(STORAGE_KEY, {})[agentId] ?? []
  const total = reviews.reduce((sum, review) => sum + review.rating, 0)
  return {
    rating: reviews.length === 0 ? 0 : total / reviews.length,
    count: reviews.length,
  }
}

export async function saveReview(
  agentId: string,
  author: { id: string; label: string },
  input: { rating: number; text: string }
): Promise<AgentReview> {
  const all = readMock<ReviewsByAgent>(STORAGE_KEY, {})
  const review: AgentReview = {
    id: `${agentId}:${author.id}`,
    agentId,
    authorId: author.id,
    authorLabel: author.label,
    rating: input.rating,
    text: input.text.trim(),
    createdAt: new Date().toISOString(),
  }
  all[agentId] = [
    review,
    ...(all[agentId] ?? []).filter((item) => item.authorId !== author.id),
  ]
  writeMock(STORAGE_KEY, all)
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return review
}

export async function deleteReview(agentId: string, authorId: string) {
  const all = readMock<ReviewsByAgent>(STORAGE_KEY, {})
  all[agentId] = (all[agentId] ?? []).filter(
    (item) => item.authorId !== authorId
  )
  writeMock(STORAGE_KEY, all)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function onReviewsChange(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}
