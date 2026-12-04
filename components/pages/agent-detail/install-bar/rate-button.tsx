// Étoiles de la barre d'actions : ma note sur l'agent, un clic ouvre l'avis complet.

"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

import { getAgentReviews, onReviewsChange } from "@/lib/api/catalog/reviews"
import { loginHref } from "@/lib/navigation/routes"

import { requestReview } from "@/components/pages/agent-detail/review-request"
import { StarRating } from "@/components/pages/agent-detail/star-rating"

type RateButtonProps = {
  agentId: string
  viewerId: string | null
  className?: string
}

export function RateButton({ agentId, viewerId, className }: RateButtonProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [myRating, setMyRating] = useState(0)

  useEffect(() => {
    if (!viewerId) return
    const refresh = () =>
      void getAgentReviews(agentId).then((reviews) =>
        setMyRating(
          reviews.find((review) => review.authorId === viewerId)?.rating ?? 0
        )
      )
    refresh()
    return onReviewsChange(refresh)
  }, [agentId, viewerId])

  function rate(rating: number) {
    if (!viewerId) {
      router.push(loginHref(pathname))
      return
    }
    requestReview(agentId, rating)
  }

  return (
    <span className={className}>
      <span className="font-medium text-foreground/80">
        {myRating ? "Your rating" : "Rate"}
      </span>
      <StarRating value={myRating} onChange={rate} />
    </span>
  )
}
