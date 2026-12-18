// Résumé des avis d'un agent : note moyenne et répartition des étoiles.

import type { AgentReview } from "@/lib/api/catalog/reviews"

export type { AgentReview }

export const MAX_RATING = 5
export const MAX_REVIEW_LENGTH = 1000

type ReviewSummary = {
  count: number
  average: number
  distribution: { rating: number; count: number }[]
}

export function summarizeReviews(reviews: AgentReview[]): ReviewSummary {
  const count = reviews.length
  const total = reviews.reduce((sum, review) => sum + review.rating, 0)
  return {
    count,
    average: count ? total / count : 0,
    distribution: Array.from({ length: MAX_RATING }, (_, i) => {
      const rating = MAX_RATING - i
      return {
        rating,
        count: reviews.filter((review) => review.rating === rating).length,
      }
    }),
  }
}
