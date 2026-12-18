// Types d'un agent du catalogue, de ses versions et de son analyse de sécurité.

import type { CategoryId } from "@/lib/agents/categories"

export type AgentType = "workflow" | "autonomous"
export type AgentRecency = "last-24h" | "last-week" | "last-month"

export type FilesystemAccess = "none" | "read-only" | "read-write"
export type TerminalAccess = "none" | "restricted" | "full"

// Statut d'un agent et d'une version dans la revue de la marketplace.
export type PublicationStatus = "pending_review" | "published" | "rejected"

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
  downloads_count: number
  version?: string
  size_bytes?: number
  secure: boolean
  spotlight: boolean
  publication_status: PublicationStatus
  category: CategoryId
  agent_type: AgentType
  runtime: string
  runtime_version?: string
  created_at?: string
  updated_at: string
}

export type AgentVersion = {
  id?: string
  version: string
  changelog: string | null
  published_at?: string
  size_bytes?: number
  permissions: AgentPermissions | null
  manifest_toml?: string
  manifest_json?: string
  repo_link?: string
  subdir?: string
  sha256?: string
  is_stable?: boolean
  review_status?: PublicationStatus
}

// Résumé de GET /agents/{id}/security : la dernière analyse connue de la marketplace.
export type AgentSecurity = {
  secure: boolean
  version?: string
  reviewStatus?: PublicationStatus
  status?: string
  riskLevel?: string
}

export type AgentDetail = Agent & {
  readme: string | null
  latest_version: AgentVersion | null
  versions: AgentVersion[]
  security: AgentSecurity | null
}
