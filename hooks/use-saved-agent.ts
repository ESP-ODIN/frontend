// Enregistrement d'un agent, avec mise à jour immédiate.

"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

import {
  isAgentSaved,
  saveAgent,
  unsaveAgent,
} from "@/lib/api/catalog/saved-agents"
import { loginHref } from "@/lib/navigation/routes"

export function useSavedAgent(agentId: string, isLoggedIn: boolean) {
  const router = useRouter()
  const pathname = usePathname()
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (isLoggedIn) void isAgentSaved(agentId).then(setSaved)
  }, [agentId, isLoggedIn])

  const toggle = useCallback(() => {
    if (!isLoggedIn) {
      router.push(loginHref(pathname))
      return
    }
    const previous = saved
    setSaved(!previous)
    ;(previous ? unsaveAgent : saveAgent)(agentId)
      .then(setSaved)
      .catch(() => setSaved(previous))
  }, [agentId, isLoggedIn, pathname, router, saved])

  return { saved, toggle }
}
