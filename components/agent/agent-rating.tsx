// Note moyenne d'un agent en étoiles, ou « No reviews » tant que personne ne l'a noté.

"use client"

import { Star } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { cn } from "@/lib/utils"
import { useAgentRating } from "@/hooks/use-agent-rating"

type AgentRatingProps = {
  agent: Pick<Agent, "id" | "rating" | "reviews_count">
  className?: string
}

export function AgentRating({ agent, className }: AgentRatingProps) {
  const { rating, count } = useAgentRating(agent)

  if (count === 0)
    return (
      <span
        title="No reviews yet"
        className={cn("inline-flex items-center gap-1 opacity-60", className)}
      >
        <Star className="size-3.5" />—
      </span>
    )

  return (
    <span
      title={`${rating.toFixed(1)} out of 5 · ${count} review${count === 1 ? "" : "s"}`}
      className={cn("inline-flex items-center gap-1", className)}
    >
      <Star className="size-3.5 fill-amber-400 text-amber-400" />
      {rating.toFixed(1)}
      <span className="opacity-60">({count})</span>
    </span>
  )
}
