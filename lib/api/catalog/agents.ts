// Service marketplace : lecture des agents du catalogue.

import { cache } from "react"

import type {
  Agent,
  AgentDetail,
  AgentPermissions,
  AgentType,
  AgentVersion,
} from "@/lib/agents/types"
import type { CategoryId } from "@/lib/agents/categories"
import { limitTags } from "@/lib/agents/tags"
import { apiData, isApiError } from "@/lib/api/http"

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
  downloads_count: number
  created_at: string
  updated_at: string
}

type ApiAgentVersion = {
  version: string
  changelog?: string | null
  published_at: string
  size_bytes?: number | null
  security_score?: number | null
  permissions?: AgentPermissions | null
  manifest_toml?: string | null
}

function toVersion(version: ApiAgentVersion): AgentVersion {
  return {
    version: version.version,
    changelog: version.changelog?.trim() || null,
    published_at: version.published_at,
    size_bytes: version.size_bytes ?? undefined,
    security_score: version.security_score ?? undefined,
    permissions: version.permissions ?? null,
    manifest_toml: version.manifest_toml ?? undefined,
  }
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
    version: apiAgent.latest_version?.version,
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

export const getAgent = cache(
  async (id: string): Promise<AgentDetail | null> => {
    try {
      const agent = await apiData<ApiAgent>(
        "marketplace",
        `/catalog/agents/${encodeURIComponent(id)}`
      )
      return {
        ...toAgent(agent),
        readme: agent.readme_markdown?.trim() || null,
        latest_version: agent.latest_version
          ? toVersion(agent.latest_version)
          : null,
      }
    } catch (error) {
      if (isApiError(error, 400, 404)) return null
      throw error
    }
  }
)

export const getAgentVersions = cache(
  async (agentName: string): Promise<AgentVersion[] | null> => {
    try {
      const versions = await apiData<ApiAgentVersion[]>(
        "marketplace",
        `/packages/${encodeURIComponent(agentName)}/versions`
      )
      return versions
        .map(toVersion)
        .sort((a, b) => b.published_at.localeCompare(a.published_at))
    } catch {
      return null
    }
  }
)
