// Service marketplace : lecture des agents du catalogue.

import { cache } from "react"

import type {
  Agent,
  AgentDetail,
  AgentPermissions,
  AgentType,
  AgentVersion,
  FilesystemAccess,
  TerminalAccess,
} from "@/lib/agents/types"
import type { CategoryId } from "@/lib/agents/categories"
import { limitTags } from "@/lib/agents/tags"
import { apiData, apiRequest, isApiError } from "@/lib/api/http"

type ApiAgent = {
  id: string
  name: string
  creator_id: string
  creator?: {
    id: string
    username?: string
    first_name?: string
    last_name?: string
  }
  category: CategoryId
  agent_type: AgentType
  runtime: string
  description?: string
  readme_markdown?: string | null
  tags?: string[]
  spotlight?: boolean
  rating?: number
  reviews_count?: number
  saves_count?: number
  latest_version?: ApiAgentVersion | null
  version?: string | null
  size_bytes?: number | null
  permissions?: ApiPermissions | null
  downloads_count: number
  created_at: string
  updated_at: string
}

type ApiPermissions = {
  network?: boolean
  filesystem?: FilesystemAccess
  env?: string[]
  terminal?: { access?: TerminalAccess; commands?: string[] }
}

type ApiAgentVersion = {
  version: string
  changelog?: string | null
  published_at?: string | null
  size_bytes?: number | null
  security_score?: number | null
  permissions?: ApiPermissions | null
  manifest_toml?: string | null
}

function toPermissions(
  permissions: ApiPermissions | null | undefined
): AgentPermissions | null {
  if (!permissions) return null
  return {
    network: permissions.network ?? false,
    filesystem: permissions.filesystem ?? "none",
    env: permissions.env ?? [],
    terminal: {
      access: permissions.terminal?.access ?? "none",
      commands: permissions.terminal?.commands ?? [],
    },
  }
}

function toVersion(version: ApiAgentVersion): AgentVersion {
  return {
    version: version.version,
    changelog: version.changelog?.trim() || null,
    published_at: version.published_at ?? undefined,
    size_bytes: version.size_bytes ?? undefined,
    security_score: version.security_score ?? undefined,
    permissions: toPermissions(version.permissions),
    manifest_toml: version.manifest_toml ?? undefined,
  }
}

function latestVersion(apiAgent: ApiAgent): AgentVersion | null {
  if (apiAgent.latest_version) return toVersion(apiAgent.latest_version)
  if (!apiAgent.version) return null
  return toVersion({
    version: apiAgent.version,
    size_bytes: apiAgent.size_bytes,
    permissions: apiAgent.permissions,
  })
}

function toAgent(apiAgent: ApiAgent): Agent {
  const { creator } = apiAgent
  return {
    id: apiAgent.id,
    name: apiAgent.name,
    creator_id: apiAgent.creator_id,
    creator_username: creator?.username || undefined,
    creator_name:
      [creator?.first_name, creator?.last_name].filter(Boolean).join(" ") ||
      undefined,
    description: apiAgent.description ?? "",
    tags: limitTags(apiAgent.tags),
    downloads_count: apiAgent.downloads_count,
    rating: apiAgent.rating ?? undefined,
    reviews_count: apiAgent.reviews_count ?? undefined,
    saves_count: apiAgent.saves_count ?? undefined,
    version: apiAgent.latest_version?.version ?? apiAgent.version ?? undefined,
    security_score: apiAgent.latest_version?.security_score ?? undefined,
    spotlight: apiAgent.spotlight ?? false,
    category: apiAgent.category,
    agent_type: apiAgent.agent_type,
    runtime: apiAgent.runtime,
    created_at: apiAgent.created_at,
    updated_at: apiAgent.updated_at,
  }
}

export const getMarketplaceAgents = cache(async (): Promise<Agent[]> => {
  const agents = await apiData<ApiAgent[]>("marketplace", "/catalog/agents")
  return agents.map(toAgent)
})

export const getCreatorAgents = cache(
  async (creatorId: string): Promise<Agent[]> => {
    try {
      const agents = await apiData<ApiAgent[]>(
        "marketplace",
        `/catalog/creators/${encodeURIComponent(creatorId)}/agents`
      )
      return agents.map(toAgent)
    } catch (error) {
      if (isApiError(error, 400, 404)) return []
      throw error
    }
  }
)

type ApiPackageVersion = {
  version: string
  changelog?: string | null
  published_at?: string | null
  manifest_json?: string | null
  repo_link?: string | null
}

async function getLatestPackageVersion(
  agentName: string
): Promise<ApiPackageVersion | null> {
  try {
    const { version } = await apiRequest<{ version: ApiPackageVersion }>(
      "marketplace",
      `/packages/${encodeURIComponent(agentName)}/latest`
    )
    return version
  } catch {
    return null
  }
}

function withPackageVersion(
  latest: AgentVersion | null,
  pkg: ApiPackageVersion | null
): AgentVersion | null {
  if (!pkg) return latest
  return {
    ...(latest ?? { version: pkg.version, permissions: null }),
    changelog: pkg.changelog?.trim() || latest?.changelog || null,
    published_at: pkg.published_at ?? latest?.published_at,
    manifest_json: pkg.manifest_json?.trim() || undefined,
    repo_link: pkg.repo_link || undefined,
  }
}

export const getAgent = cache(
  async (id: string): Promise<AgentDetail | null> => {
    try {
      const agent = await apiData<ApiAgent>(
        "marketplace",
        `/catalog/agents/${encodeURIComponent(id)}`
      )
      const pkg = await getLatestPackageVersion(agent.name)
      return {
        ...toAgent(agent),
        readme: agent.readme_markdown?.trim() || null,
        latest_version: withPackageVersion(latestVersion(agent), pkg),
      }
    } catch (error) {
      if (isApiError(error, 400, 404)) return null
      throw error
    }
  }
)
