// Étoiles de la barre d'actions : ma note sur l'agent, un clic ouvre l'avis complet.

"use client"

import { usePathname, useRouter } from "next/navigation"

import { loginHref } from "@/lib/navigation/routes"

import { requestReview } from "@/components/pages/agent-detail/review-request"
import { StarRating } from "@/components/pages/agent-detail/star-rating"

type RateButtonProps = {
  agentId: string
  viewerId: string | null
  myRating: number
  className?: string
}

export function RateButton({
  agentId,
  viewerId,
  myRating,
  className,
}: RateButtonProps) {
  const router = useRouter()
  const pathname = usePathname()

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
