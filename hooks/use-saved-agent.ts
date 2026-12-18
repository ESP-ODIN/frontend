// Enregistrement d'un agent dans mes favoris (API marketplace), avec mise à jour immédiate.

"use client"

import { useCallback, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

import { setAgentSavedAction } from "@/lib/agents/agent-actions"
import { loginHref } from "@/lib/navigation/routes"

export function useSavedAgent(
  agentId: string,
  isLoggedIn: boolean,
  initialSaved = false
) {
  const router = useRouter()
  const pathname = usePathname()
  const [saved, setSaved] = useState(initialSaved)
  const [error, setError] = useState<string | null>(null)

  const toggle = useCallback(() => {
    if (!isLoggedIn) {
      router.push(loginHref(pathname))
      return
    }
    const next = !saved
    setSaved(next)
    setError(null)
    void setAgentSavedAction(agentId, next).then((result) => {
      if (result.ok) return
      setSaved(!next)
      setError(result.error)
    })
  }, [agentId, isLoggedIn, pathname, router, saved])

  return { saved, toggle, error }
}
