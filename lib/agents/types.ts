// Types d'un agent du catalogue.

import type { CategoryId } from "@/lib/agents/categories"

export type AgentType = "workflow" | "autonomous"
export type AgentRecency = "last-24h" | "last-week" | "last-month"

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
  is_official_pick: boolean
  secure: boolean
  featured?: boolean
  category: CategoryId
  agent_type: AgentType
  runtime: string
  created_at?: string
  updated_at: string
}

type AgentPermission = { label: string; granted: boolean }

export type AgentDetail = Agent & {
  readme: string | null
  permissions: AgentPermission[]
}
