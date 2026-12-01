// Conversion du manifest en body pour POST /catalog/agents.

import type { CreateAgentRequest } from "@/lib/api/catalog/publish"
import type { Manifest } from "@/lib/publish/types"

export function toCreateAgentRequest(
  manifest: Manifest,
  creatorId: string,
  readmeMarkdown: string | null
): CreateAgentRequest {
  const { package: pkg, run } = manifest
  return {
    name: pkg.name,
    creator_id: creatorId,
    category: pkg.category,
    agent_type: pkg.type,
    runtime: run.runtime,
    description: pkg.description.trim() || undefined,
    readme_markdown: readmeMarkdown ?? undefined,
  }
}
