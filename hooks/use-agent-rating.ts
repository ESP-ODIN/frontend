// Note moyenne d'un agent : celle de l'API si elle existe, sinon celle des avis mockés, tenue à jour.

"use client"

import { useSyncExternalStore } from "react"

import type { Agent } from "@/lib/agents/types"
import { onReviewsChange, readReviewSummary } from "@/lib/api/catalog/reviews"

type RatingSummary = { rating: number; count: number; fromApi: boolean }

const EMPTY: RatingSummary = { rating: 0, count: 0, fromApi: false }
const cache = new Map<string, RatingSummary>()

function snapshot(agentId: string): RatingSummary {
  const { rating, count } = readReviewSummary(agentId)
  const cached = cache.get(agentId)
  if (cached && cached.rating === rating && cached.count === count)
    return cached
  const next = { rating, count, fromApi: false }
  cache.set(agentId, next)
  return next
}

export function useAgentRating(
  agent: Pick<Agent, "id" | "rating" | "reviews_count">
): RatingSummary {
  const local = useSyncExternalStore(
    onReviewsChange,
    () => snapshot(agent.id),
    () => EMPTY
  )
  if (agent.rating !== undefined)
    return {
      rating: agent.rating,
      count: agent.reviews_count ?? 0,
      fromApi: true,
    }
  return local
}
