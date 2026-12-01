// Actions serveur de la publication : nom disponible, nouvel agent et nouvelle version.

"use server"

import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { createAgent, createAgentVersion } from "@/lib/api/catalog/publish"
import { ApiError } from "@/lib/api/http"
import { getSessionAccount } from "@/lib/auth/session"
import { stringifyManifestToml } from "@/lib/publish/manifest-toml"
import { toCreateAgentRequest } from "@/lib/publish/payload"
import { fetchReadmeMarkdown } from "@/lib/publish/readme"
import type { Manifest } from "@/lib/publish/types"

type NameAvailability = { available: boolean; reason?: string }

type PublishResult =
  { ok: true; id: string; name: string } | { ok: false; error: string }

export async function checkNameAvailabilityAction(
  name: string
): Promise<NameAvailability> {
  const agents = await getMarketplaceAgents()
  const normalized = name.trim().toLowerCase()
  const taken = agents.some((agent) => agent.name.toLowerCase() === normalized)
  return taken
    ? {
        available: false,
        reason: "This name is already taken by another package.",
      }
    : { available: true }
}

export async function publishAgentAction(
  manifest: Manifest
): Promise<PublishResult> {
  const account = await getSessionAccount()
  if (!account)
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    }

  const { repository, readme } = manifest.package
  const readmeMarkdown = await fetchReadmeMarkdown(repository, readme)

  try {
    const agent = await createAgent(
      toCreateAgentRequest(manifest, account.id, readmeMarkdown)
    )
    return { ok: true, id: agent.id, name: agent.name }
  } catch (error) {
    return publishError(error)
  }
}

function publishError(error: unknown): PublishResult {
  if (error instanceof ApiError && error.status === 400)
    return {
      ok: false,
      error:
        "The marketplace rejected some fields. Check the form and try again.",
    }
  if (error instanceof ApiError)
    return {
      ok: false,
      error:
        "Publication failed on the marketplace side. Please try again later.",
    }
  return { ok: false, error: "Network error. Please try again later." }
}

export async function publishVersionAction(
  agentId: string,
  manifest: Manifest
): Promise<PublishResult> {
  const account = await getSessionAccount()
  if (!account)
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    }

  const { repository, readme, version, changelog } = manifest.package
  const readmeMarkdown = await fetchReadmeMarkdown(repository, readme)

  try {
    await createAgentVersion(agentId, {
      version,
      changelog,
      readme_markdown: readmeMarkdown || undefined,
      manifest_toml: stringifyManifestToml(manifest),
    })
    return { ok: true, id: agentId, name: manifest.package.name }
  } catch (error) {
    return publishError(error)
  }
}
