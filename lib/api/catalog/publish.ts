// Service marketplace : publication d'un agent et de ses nouvelles versions.

import { apiData } from "@/lib/api/http"

export type CreateAgentRequest = {
  name: string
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

export function createAgent(
  body: CreateAgentRequest,
  token: string
): Promise<CreatedAgent> {
  return apiData<CreatedAgent>("marketplace", "/catalog/agents", {
    method: "POST",
    body,
    token,
  })
}

export type CreateVersionRequest = {
  version: string
  changelog: string
  readme_markdown?: string
  manifest_toml: string
}

export function createAgentVersion(
  agentId: string,
  body: CreateVersionRequest,
  token: string
): Promise<CreatedAgent> {
  return apiData<CreatedAgent>(
    "marketplace",
    `/catalog/agents/${encodeURIComponent(agentId)}/versions`,
    { method: "POST", body, token }
  )
}
