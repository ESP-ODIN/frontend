// Like, dislike et save d'un agent, avec mise à jour immédiate.

"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

import {
  NO_INTERACTIONS,
  type AgentInteractions,
  dislikeAgent,
  getAgentInteractions,
  likeAgent,
  saveAgent,
  undislikeAgent,
  unlikeAgent,
  unsaveAgent,
} from "@/lib/api/catalog/agent-interactions"

export function useAgentInteractions(id: string, isLoggedIn: boolean) {
  const router = useRouter()
  const pathname = usePathname()
  const [state, setState] = useState<AgentInteractions>(NO_INTERACTIONS)

  useEffect(() => {
    if (!isLoggedIn) return
    let cancelled = false

    getAgentInteractions(id).then((next) => {
      if (!cancelled) setState(next)
    })

    return () => {
      cancelled = true
    }
  }, [id, isLoggedIn])

  const mutate = useCallback(
    (
      optimistic: (prev: AgentInteractions) => AgentInteractions,
      call: (id: string) => Promise<AgentInteractions>
    ) => {
      if (!isLoggedIn) {
        router.push(`/login?next=${encodeURIComponent(pathname)}`)
        return
      }

      let rollbackTo = NO_INTERACTIONS
      setState((prev) => {
        rollbackTo = prev
        return optimistic(prev)
      })
      call(id)
        .then(setState)
        .catch(() => {
          setState(rollbackTo)
        })
    },
    [id, isLoggedIn, router, pathname]
  )

  return {
    liked: state.liked,
    disliked: state.disliked,
    saved: state.saved,
    toggleLike: () =>
      mutate(
        (prev) => ({ ...prev, liked: !prev.liked, disliked: false }),
        state.liked ? unlikeAgent : likeAgent
      ),
    toggleDislike: () =>
      mutate(
        (prev) => ({ ...prev, disliked: !prev.disliked, liked: false }),
        state.disliked ? undislikeAgent : dislikeAgent
      ),
    toggleSave: () =>
      mutate(
        (prev) => ({ ...prev, saved: !prev.saved }),
        state.saved ? unsaveAgent : saveAgent
      ),
  }
}
