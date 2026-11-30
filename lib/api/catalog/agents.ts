// Service marketplace : lecture des agents du catalogue.

import { cache } from "react"

import type { Agent, AgentDetail, AgentType } from "@/lib/agents/types"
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
  is_official_pick: boolean
  featured?: boolean
  secure?: boolean
  downloads_count: number
  created_at: string
  updated_at: string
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
    is_official_pick: apiAgent.is_official_pick,
    featured: apiAgent.featured ?? true,
    secure: apiAgent.secure ?? true,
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
        permissions: [],
      }
    } catch (error) {
      if (isApiError(error, 400, 404)) return null
      throw error
    }
  }
)
