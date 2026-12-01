// Service marketplace : POST /catalog/agents, la publication d'un agent.

import { apiData } from "@/lib/api/http"

export type CreateAgentRequest = {
  name: string
  creator_id: string
  category: string
  agent_type: string
  runtime: string
  description?: string
  readme_markdown?: string
  tags: string[]
  version: string
  changelog?: string
  repo_link?: string
  manifest_toml: string
}

type CreatedAgent = { id: string; name: string }

export function createAgent(body: CreateAgentRequest): Promise<CreatedAgent> {
  return apiData<CreatedAgent>("marketplace", "/catalog/agents", {
    method: "POST",
    body,
  })
}
