// Actions serveur de la fiche agent : enregistrer l'agent et télécharger une version.

"use server"

import { getAgentDownload } from "@/lib/api/catalog/agents"
import { saveAgent, unsaveAgent } from "@/lib/api/catalog/saved-agents"
import { ApiUnavailableError, isApiError } from "@/lib/api/http"
import { getSessionToken } from "@/lib/auth/session"

export type AgentActionResult<T> =
  { ok: true; data: T } | { ok: false; error: string }

export async function setAgentSavedAction(
  agentId: string,
  saved: boolean
): Promise<AgentActionResult<boolean>> {
  const token = await getSessionToken()
  if (!token) return { ok: false, error: "Sign in to save agents." }
  try {
    await (saved ? saveAgent : unsaveAgent)(agentId, token)
    return { ok: true, data: saved }
  } catch (error) {
    if (error instanceof ApiUnavailableError)
      return { ok: false, error: "The marketplace is unreachable right now." }
    if (isApiError(error, 404))
      return { ok: false, error: "This agent doesn't exist anymore." }
    return { ok: false, error: "Couldn't update your saved agents." }
  }
}

// Compte le téléchargement (source=web) et renvoie l'archive GitHub de la version.
export async function downloadAgentAction(
  name: string,
  version: string
): Promise<AgentActionResult<string>> {
  try {
    const download = await getAgentDownload(name, version)
    return { ok: true, data: download.url }
  } catch (error) {
    if (isApiError(error, 403))
      return {
        ok: false,
        error: "This version was rejected by the security review.",
      }
    if (isApiError(error, 404))
      return { ok: false, error: "This version can't be downloaded." }
    return { ok: false, error: "The download couldn't start. Try again later." }
  }
}
