// Actions serveur des avis d'un agent : lecture avec les auteurs, publication, modification, suppression.

"use server"

import { refresh } from "next/cache"

import {
  createReview,
  deleteReview,
  listAgentReviews,
  updateReview,
  type AgentReview,
  type ApiReview,
} from "@/lib/api/catalog/reviews"
import { ApiUnavailableError, isApiError } from "@/lib/api/http"
import { MAX_RATING, MAX_REVIEW_LENGTH } from "@/lib/agents/reviews"
import { getSessionToken } from "@/lib/auth/session"
import { resolveAuthors } from "@/lib/profiles/authors"
import type { FeedAuthor } from "@/lib/social/types"

export type ReviewResult<T> =
  { ok: true; data: T } | { ok: false; error: string }

function toReview(review: ApiReview, author: FeedAuthor): AgentReview {
  return {
    id: review.id,
    agentId: review.agent_id,
    authorId: review.user_id,
    authorLabel: author.label,
    authorHandle: author.handle,
    authorAvatarUrl: author.avatarUrl,
    rating: review.stars,
    text: review.comment?.trim() ?? "",
    createdAt: review.created_at,
    updatedAt: review.updated_at,
  }
}

function reviewError(error: unknown, fallback: string): string {
  if (error instanceof ApiUnavailableError)
    return "The marketplace is unreachable right now."
  if (isApiError(error, 401))
    return "Your session has expired. Please sign in again."
  if (isApiError(error, 403)) return "You can only change your own review."
  if (isApiError(error, 404))
    return "This review or agent doesn't exist anymore."
  if (isApiError(error, 409)) return "You already reviewed this agent."
  return fallback
}

export async function loadAgentReviewsAction(
  agentId: string
): Promise<ReviewResult<AgentReview[]>> {
  try {
    const reviews = await listAgentReviews(agentId)
    const authors = await resolveAuthors(
      reviews.map((review) => review.user_id)
    )
    return {
      ok: true,
      data: reviews.map((review) =>
        toReview(review, authors.get(review.user_id)!)
      ),
    }
  } catch (error) {
    return {
      ok: false,
      error: reviewError(error, "Reviews couldn't be loaded."),
    }
  }
}

// Crée mon avis, ou le modifie si j'en ai déjà un (reviewId).
export async function saveReviewAction(
  agentId: string,
  input: { rating: number; text: string },
  reviewId?: string
): Promise<ReviewResult<AgentReview>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: "Sign in to rate this agent." }

  const stars = Math.round(input.rating)
  if (stars < 1 || stars > MAX_RATING)
    return { ok: false, error: `Pick between 1 and ${MAX_RATING} stars.` }
  const comment = input.text.trim().slice(0, MAX_REVIEW_LENGTH)

  try {
    const saved = reviewId
      ? await updateReview(agentId, reviewId, { stars, comment }, token)
      : await createReview(agentId, { stars, comment }, token)
    const authors = await resolveAuthors([saved.user_id])
    refresh()
    return { ok: true, data: toReview(saved, authors.get(saved.user_id)!) }
  } catch (error) {
    return {
      ok: false,
      error: reviewError(error, "Your review couldn't be saved."),
    }
  }
}

export async function deleteReviewAction(
  agentId: string,
  reviewId: string
): Promise<ReviewResult<null>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: "Sign in to delete your review." }
  try {
    await deleteReview(agentId, reviewId, token)
    refresh()
    return { ok: true, data: null }
  } catch (error) {
    if (isApiError(error, 404)) {
      refresh()
      return { ok: true, data: null }
    }
    return {
      ok: false,
      error: reviewError(error, "Your review couldn't be deleted."),
    }
  }
}
