// Catalogue des agents côté client, chargé une seule fois pour toute la page.

"use client"

import { useEffect, useState } from "react"

import type { Agent } from "@/lib/agents/types"

let request: Promise<Agent[]> | null = null

export function loadCatalog(): Promise<Agent[]> {
  request ??= fetch("/api/agents")
    .then((response) => (response.ok ? response.json() : { data: [] }))
    .then(({ data }: { data: Agent[] }) => data)
    .catch(() => {
      request = null
      return []
    })
  return request
}

export function useCatalog(): Agent[] | null {
  const [agents, setAgents] = useState<Agent[] | null>(null)

  useEffect(() => {
    let cancelled = false
    loadCatalog().then((value) => {
      if (!cancelled) setAgents(value)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return agents
}
