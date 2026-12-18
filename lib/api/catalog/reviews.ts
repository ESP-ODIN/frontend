// Service marketplace : avis sur un agent (note de 1 à 5 et commentaire), un par personne.

import { cache } from "react"

import { apiData, apiRequest, isApiError } from "@/lib/api/http"

export type AgentReview = {
  id: string
  agentId: string
  authorId: string
  authorLabel: string
  authorHandle?: string
  authorAvatarUrl?: string
  rating: number
  text: string
  createdAt: string
  updatedAt: string
}

export type ApiReview = {
  id: string
  user_id: string
  agent_id: string
  stars: number
  comment?: string | null
  created_at: string
  updated_at: string
}

type ApiReviewList = {
  count: number
  average_stars: number | null
  data: ApiReview[]
}

export type ReviewInput = { stars: number; comment: string }

export const listAgentReviews = cache(
  async (agentId: string): Promise<ApiReview[]> => {
    try {
      const { data } = await apiRequest<ApiReviewList>(
        "marketplace",
        `/agents/${encodeURIComponent(agentId)}/reviews`
      )
      return data
    } catch (error) {
      if (isApiError(error, 400, 404)) return []
      throw error
    }
  }
)

export function createReview(
  agentId: string,
  input: ReviewInput,
  token: string
): Promise<ApiReview> {
  return apiData<ApiReview>(
    "marketplace",
    `/agents/${encodeURIComponent(agentId)}/reviews`,
    { method: "POST", body: input, token }
  )
}

// Un commentaire vide efface le commentaire existant.
export function updateReview(
  agentId: string,
  reviewId: string,
  input: ReviewInput,
  token: string
): Promise<ApiReview> {
  return apiData<ApiReview>(
    "marketplace",
    `/agents/${encodeURIComponent(agentId)}/reviews/${encodeURIComponent(reviewId)}`,
    { method: "PATCH", body: input, token }
  )
}

export function deleteReview(
  agentId: string,
  reviewId: string,
  token: string
): Promise<void> {
  return apiRequest(
    "marketplace",
    `/agents/${encodeURIComponent(agentId)}/reviews/${encodeURIComponent(reviewId)}`,
    { method: "DELETE", token }
  )
}
