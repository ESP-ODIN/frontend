// Lien entre les étoiles de la barre d'actions et l'onglet Reviews : un clic ouvre le formulaire d'avis.

"use client"

import { useEffect } from "react"

const EVENT = "odin:review-request"

type ReviewRequest = { agentId: string; rating: number }

export function requestReview(agentId: string, rating: number) {
  window.dispatchEvent(
    new CustomEvent<ReviewRequest>(EVENT, { detail: { agentId, rating } })
  )
}

export function useReviewRequest(
  agentId: string,
  onRequest: (rating: number) => void
) {
  useEffect(() => {
    function handle(event: Event) {
      const { detail } = event as CustomEvent<ReviewRequest>
      if (detail.agentId === agentId) onRequest(detail.rating)
    }
    window.addEventListener(EVENT, handle)
    return () => window.removeEventListener(EVENT, handle)
  }, [agentId, onRequest])
}
