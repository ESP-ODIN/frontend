// Note moyenne d'un agent en étoiles, avec son nombre d'avis.

"use client"

import { useEffect, useState } from "react"
import { Star } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { summarizeReviews } from "@/lib/agents/reviews"
import { getAgentReviews, onReviewsChange } from "@/lib/api/catalog/reviews"
import { cn } from "@/lib/utils"

type Rating = { average: number; count: number }

function useAgentRating(
  agent: Pick<Agent, "id" | "rating" | "reviews_count">
): Rating {
  const fromApi =
    agent.rating !== undefined
      ? { average: agent.rating, count: agent.reviews_count ?? 0 }
      : null
  const [local, setLocal] = useState<Rating>({ average: 0, count: 0 })

  useEffect(() => {
    if (fromApi) return
    const refresh = () =>
      void getAgentReviews(agent.id).then((reviews) =>
        setLocal(summarizeReviews(reviews))
      )
    refresh()
    return onReviewsChange(refresh)
  }, [agent.id, fromApi])

  return fromApi ?? local
}

type AgentRatingProps = {
  agent: Pick<Agent, "id" | "rating" | "reviews_count">
  variant?: "inline" | "stat"
  className?: string
}

export function AgentRating({
  agent,
  variant = "inline",
  className,
}: AgentRatingProps) {
  const { average, count } = useAgentRating(agent)
  const label = count ? average.toFixed(1) : "—"

  if (variant === "stat") return <span className={className}>{label}</span>

  return (
    <span
      title={
        count
          ? `${label} out of 5 · ${count} review${count === 1 ? "" : "s"}`
          : "No review yet"
      }
      className={cn("inline-flex items-center gap-1", className)}
    >
      <Star
        className={cn(
          "size-3.5",
          count ? "fill-amber-400 text-amber-400" : "text-current"
        )}
      />
      {label}
      {count > 0 && <span className="opacity-60">({count})</span>}
    </span>
  )
}
