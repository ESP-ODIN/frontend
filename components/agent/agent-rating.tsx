// Note moyenne d'un agent en étoiles, affichée seulement quand l'API la fournit.

import { Star } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { cn } from "@/lib/utils"

type AgentRatingProps = {
  agent: Pick<Agent, "rating" | "reviews_count">
  className?: string
}

export function AgentRating({ agent, className }: AgentRatingProps) {
  if (agent.rating === undefined) return null
  const count = agent.reviews_count ?? 0

  return (
    <span
      title={`${agent.rating.toFixed(1)} out of 5 · ${count} review${count === 1 ? "" : "s"}`}
      className={cn("inline-flex items-center gap-1", className)}
    >
      <Star className="size-3.5 fill-amber-400 text-amber-400" />
      {agent.rating.toFixed(1)}
      <span className="opacity-60">({count})</span>
    </span>
  )
}
