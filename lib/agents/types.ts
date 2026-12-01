// Types d'un agent du catalogue et de sa dernière version.

import type { CategoryId } from "@/lib/agents/categories"

export type AgentType = "workflow" | "autonomous"
export type AgentRecency = "last-24h" | "last-week" | "last-month"

export type FilesystemAccess = "none" | "read-only" | "read-write"
export type TerminalAccess = "none" | "restricted" | "full"

export type AgentPermissions = {
  network: boolean
  filesystem: FilesystemAccess
  env: string[]
  terminal: { access: TerminalAccess; commands: string[] }
}

export type Agent = {
  id: string
  name: string
  creator_id: string
  creator_username?: string
  creator_name?: string
  description: string
  tags?: string[]
  rating?: number
  reviews_count?: number
  saves_count?: number
  downloads_count: number
  version?: string
  security_score?: number
  spotlight: boolean
  category: CategoryId
  agent_type: AgentType
  runtime: string
  created_at?: string
  updated_at: string
}

export type AgentVersion = {
  version: string
  changelog: string | null
  published_at?: string
  size_bytes?: number
  security_score?: number
  permissions: AgentPermissions | null
  manifest_toml?: string
  manifest_json?: string
  repo_link?: string
}

export type AgentDetail = Agent & {
  readme: string | null
  latest_version: AgentVersion | null
}
