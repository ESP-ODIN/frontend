// Service marketplace : création d'un agent (POST /agents) et publication de ses versions (POST /packages/publish).

import { apiData, apiRequest } from "@/lib/api/http"

export type CreateAgentRequest = {
  name: string
  category: string
  agent_type: string
  runtime: string
  runtime_version?: string
  description?: string
  readme_markdown?: string
}

type CreatedAgent = { id: string; name: string }

export function createAgent(
  body: CreateAgentRequest,
  token: string
): Promise<CreatedAgent> {
  return apiData<CreatedAgent>("marketplace", "/agents", {
    method: "POST",
    body,
    token,
  })
}

export type PublishPackageRequest = {
  name: string
  version: string
  // https://github.com/<owner>/<repo>, sans branche ni dossier.
  repo_url: string
  commit_sha: string
  // Empreinte de l'archive du commit sur GitHub.
  sha256: string
  size_bytes?: number
  is_stable?: boolean
  changelog?: string
  manifest_toml?: string
  manifest_json?: object
  subdir?: string
}

// submitted : analyse demandée ; unavailable : service injoignable, la version
// reste en attente ; skipped : service non configuré.
export type PublishSecurityStatus = {
  status: "submitted" | "unavailable" | "skipped"
  message: string
}

type PublishPackageResponse = {
  data: { id: string; version: string; review_status: string }
  security: PublishSecurityStatus
}

// La marketplace demande l'analyse de sécurité avant de répondre : délai plus long.
const PUBLISH_TIMEOUT_MS = 20_000

export function publishPackage(
  body: PublishPackageRequest,
  token: string
): Promise<PublishPackageResponse> {
  return apiRequest<PublishPackageResponse>(
    "marketplace",
    "/packages/publish",
    { method: "POST", body, token, timeoutMs: PUBLISH_TIMEOUT_MS }
  )
}
