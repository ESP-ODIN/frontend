// Service marketplace : agents enregistrés (favoris) de la personne connectée.

import { cache } from "react"

import { apiData, apiRequest, isApiError } from "@/lib/api/http"

type ApiSavedAgent = { id: string }

export const getSavedAgentIds = cache(
  async (token: string): Promise<string[]> => {
    const agents = await apiData<ApiSavedAgent[]>(
      "marketplace",
      "/profiles/me/saved-agents",
      { token }
    )
    return agents.map((agent) => agent.id)
  }
)

// 409 : déjà enregistré, l'état voulu est atteint.
export async function saveAgent(agentId: string, token: string) {
  try {
    await apiRequest(
      "marketplace",
      `/agents/${encodeURIComponent(agentId)}/bookmarks`,
      { method: "POST", token }
    )
  } catch (error) {
    if (!isApiError(error, 409)) throw error
  }
}

export function unsaveAgent(agentId: string, token: string): Promise<void> {
  return apiRequest(
    "marketplace",
    `/agents/${encodeURIComponent(agentId)}/bookmarks`,
    { method: "DELETE", token }
  )
}
