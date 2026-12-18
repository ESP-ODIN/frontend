// Service marketplace : agents du catalogue, versions, sécurité, classement et téléchargement.

import { cache } from "react"

import type {
  Agent,
  AgentDetail,
  AgentSecurity,
  AgentType,
  AgentVersion,
  PublicationStatus,
} from "@/lib/agents/types"
import type { CategoryId } from "@/lib/agents/categories"
import { limitTags } from "@/lib/agents/tags"
import {
  permissionsFromManifestJson,
  permissionsFromToml,
  toPermissions,
} from "@/lib/agents/manifest"
import { apiData, apiRequest, isApiError } from "@/lib/api/http"
import { getPublicProfiles } from "@/lib/api/social/profiles"

type ApiAgent = {
  id: string
  name: string
  creator_id: string
  category: CategoryId
  agent_type: AgentType
  runtime: string
  runtime_version?: string | null
  description?: string | null
  readme_markdown?: string | null
  is_official_pick?: boolean
  secure?: boolean
  publication_status?: PublicationStatus
  downloads_count: number
  average_rating?: number | null
  ratings_count?: number
  tags?: string[] | null
  version?: string | null
  size_bytes?: number | null
  permissions?: unknown
  created_at: string
  updated_at: string
}

type ApiAgentVersion = {
  id: string
  version: string
  sha256?: string
  manifest_toml?: string | null
  manifest_json?: Record<string, unknown> | null
  changelog?: string | null
  is_stable?: boolean
  review_status?: PublicationStatus
  size_bytes?: number | null
  published_at?: string
  repo_link?: string | null
  subdir?: string | null
}

type ApiSecurity = {
  secure: boolean
  version?: string
  review_status?: PublicationStatus
  status?: string
  risk_level?: string
}

const PAGE_SIZE = 100
const MAX_PAGES = 20

function toAgent(apiAgent: ApiAgent): Agent {
  return {
    id: apiAgent.id,
    name: apiAgent.name,
    creator_id: apiAgent.creator_id,
    description: apiAgent.description ?? "",
    tags: limitTags(apiAgent.tags ?? undefined),
    downloads_count: apiAgent.downloads_count,
    rating:
      apiAgent.ratings_count && apiAgent.average_rating != null
        ? apiAgent.average_rating
        : undefined,
    reviews_count: apiAgent.ratings_count ?? undefined,
    version: apiAgent.version ?? undefined,
    size_bytes: apiAgent.size_bytes ?? undefined,
    secure: apiAgent.secure ?? false,
    spotlight: apiAgent.is_official_pick ?? false,
    publication_status: apiAgent.publication_status ?? "published",
    category: apiAgent.category,
    agent_type: apiAgent.agent_type,
    runtime: apiAgent.runtime,
    runtime_version: apiAgent.runtime_version ?? undefined,
    created_at: apiAgent.created_at,
    updated_at: apiAgent.updated_at,
  }
}

// Le marketplace ne renvoie que creator_id : le nom vient du profil social du créateur.
async function withCreators(agents: Agent[]): Promise<Agent[]> {
  const profiles = await getPublicProfiles(
    agents.map((agent) => agent.creator_id)
  ).catch(() => new Map())
  return agents.map((agent) => {
    const profile = profiles.get(agent.creator_id)
    if (!profile) return agent
    return {
      ...agent,
      creator_username: profile.username,
      creator_name: profile.displayName,
    }
  })
}

async function listAgents(
  query: Record<string, string>,
  token?: string | null
): Promise<ApiAgent[]> {
  const agents: ApiAgent[] = []
  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({
      ...query,
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
    })
    const batch = await apiData<ApiAgent[]>(
      "marketplace",
      `/agents?${params}`,
      { token }
    )
    agents.push(...batch)
    if (batch.length < PAGE_SIZE) break
  }
  return agents
}

// Catalogue public : seuls les agents publiés (revue de sécurité validée) sont listés.
export const getMarketplaceAgents = cache(async (): Promise<Agent[]> => {
  const agents = await listAgents({})
  return withCreators(agents.map(toAgent))
})

// Agents d'un créateur ; avec le token du créateur lui-même, ses agents en revue sont inclus.
export const getCreatorAgents = cache(
  async (creatorId: string, token?: string | null): Promise<Agent[]> => {
    try {
      const agents = await listAgents({ creator_id: creatorId }, token)
      return withCreators(agents.map(toAgent))
    } catch (error) {
      if (isApiError(error, 400, 404)) return []
      throw error
    }
  }
)

export type LeaderboardSort = "downloads" | "rating" | "trending"

export const getLeaderboard = cache(
  async (
    sort: LeaderboardSort,
    limit = 10,
    category?: string
  ): Promise<Agent[]> => {
    const params = new URLSearchParams({ sort, limit: String(limit) })
    if (category) params.set("category", category)
    const agents = await apiData<ApiAgent[]>(
      "marketplace",
      `/agents/leaderboard?${params}`
    )
    return withCreators(agents.map(toAgent))
  }
)

function toVersion(version: ApiAgentVersion): AgentVersion {
  const manifestJson =
    version.manifest_json && typeof version.manifest_json === "object"
      ? version.manifest_json
      : null
  return {
    id: version.id,
    version: version.version,
    changelog: version.changelog?.trim() || null,
    published_at: version.published_at,
    size_bytes: version.size_bytes ?? undefined,
    permissions:
      permissionsFromManifestJson(manifestJson) ??
      permissionsFromToml(version.manifest_toml),
    manifest_toml: version.manifest_toml?.trim() || undefined,
    manifest_json: manifestJson
      ? JSON.stringify(manifestJson, null, 2)
      : undefined,
    repo_link: version.repo_link || undefined,
    subdir: version.subdir || undefined,
    sha256: version.sha256 || undefined,
    is_stable: version.is_stable,
    review_status: version.review_status,
  }
}

export const getAgentVersions = cache(
  async (agentName: string): Promise<AgentVersion[]> => {
    try {
      const { data } = await apiRequest<{ data: ApiAgentVersion[] }>(
        "marketplace",
        `/packages/${encodeURIComponent(agentName)}/versions`
      )
      return data
        .map(toVersion)
        .sort((a, b) =>
          (b.published_at ?? "").localeCompare(a.published_at ?? "")
        )
    } catch (error) {
      if (isApiError(error, 404)) return []
      throw error
    }
  }
)

export const getAgentSecurity = cache(
  async (agentId: string): Promise<AgentSecurity | null> => {
    try {
      const security = await apiData<ApiSecurity>(
        "marketplace",
        `/agents/${encodeURIComponent(agentId)}/security`
      )
      return {
        secure: security.secure,
        version: security.version,
        reviewStatus: security.review_status,
        status: security.status,
        riskLevel: security.risk_level,
      }
    } catch {
      return null
    }
  }
)

// La version affichée : celle du catalogue (dernière stable) si on la trouve, sinon la plus récente.
function pickLatest(
  agent: ApiAgent,
  versions: AgentVersion[]
): AgentVersion | null {
  const listed = versions.find((version) => version.version === agent.version)
  const latest = listed ?? versions[0] ?? null
  if (latest) {
    return {
      ...latest,
      permissions: latest.permissions ?? toPermissions(agent.permissions),
    }
  }
  if (!agent.version) return null
  return {
    version: agent.version,
    changelog: null,
    size_bytes: agent.size_bytes ?? undefined,
    permissions: toPermissions(agent.permissions),
  }
}

export const getAgent = cache(
  async (id: string): Promise<AgentDetail | null> => {
    let apiAgent: ApiAgent
    try {
      apiAgent = await apiData<ApiAgent>(
        "marketplace",
        `/agents/${encodeURIComponent(id)}`
      )
    } catch (error) {
      if (isApiError(error, 400, 404)) return null
      throw error
    }

    const [[agent], versions, security] = await Promise.all([
      withCreators([toAgent(apiAgent)]),
      getAgentVersions(apiAgent.name).catch(() => []),
      getAgentSecurity(apiAgent.id),
    ])
    return {
      ...agent,
      readme: apiAgent.readme_markdown?.trim() || null,
      latest_version: pickLatest(apiAgent, versions),
      versions,
      security,
    }
  }
)

type ApiNameCheck = { name: string; available: boolean }

export async function checkAgentName(
  name: string,
  token: string
): Promise<boolean> {
  const params = new URLSearchParams({ name })
  const result = await apiRequest<ApiNameCheck>(
    "marketplace",
    `/agents/check-name?${params}`,
    { token }
  )
  return result.available
}

type ApiDownload = {
  name: string
  version: string
  download_url: string
  subdir?: string | null
  sha256?: string
  size_bytes?: number | null
}

export type AgentDownload = {
  url: string
  version: string
  subdir?: string
  sha256?: string
  sizeBytes?: number
}

// Compte un téléchargement côté marketplace (source=web) et renvoie l'archive GitHub de la version.
export async function getAgentDownload(
  name: string,
  version: string
): Promise<AgentDownload> {
  const download = await apiRequest<ApiDownload>(
    "marketplace",
    `/packages/${encodeURIComponent(name)}/${encodeURIComponent(version)}/download?source=web`
  )
  return {
    url: download.download_url,
    version: download.version,
    subdir: download.subdir || undefined,
    sha256: download.sha256 || undefined,
    sizeBytes: download.size_bytes ?? undefined,
  }
}

type ApiDoctorStatus = {
  status: string
  api_version?: string
  database?: { status: string; latency_ms?: number }
}

export type MarketplaceStatus = {
  ok: boolean
  apiVersion?: string
  databaseLatencyMs?: number
}

export async function getMarketplaceStatus(): Promise<MarketplaceStatus> {
  try {
    const status = await apiRequest<ApiDoctorStatus>(
      "marketplace",
      "/system/doctor-status",
      { timeoutMs: 4000 }
    )
    return {
      ok: status.status === "ok" && (status.database?.status ?? "up") === "up",
      apiVersion: status.api_version,
      databaseLatencyMs: status.database?.latency_ms,
    }
  } catch {
    return { ok: false }
  }
}
