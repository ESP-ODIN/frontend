// Note moyenne d'un agent et nombre d'avis, tels que la marketplace les calcule.

import type { Agent } from "@/lib/agents/types"

type RatingSummary = { rating: number; count: number }

export function useAgentRating(
  agent: Pick<Agent, "rating" | "reviews_count">
): RatingSummary {
  return { rating: agent.rating ?? 0, count: agent.reviews_count ?? 0 }
}
