// Brouillon de nouvelle version : le formulaire prérempli avec l'agent déjà publié.

import type { AgentDetail } from "@/lib/agents/types"
import type { CategoryId } from "@/lib/agents/categories"
import { DEFAULT_FORM_DATA } from "@/lib/publish/constants"
import type { PublishFormData, RuntimeId } from "@/lib/publish/types"

export type VersionTarget = {
  id: string
  name: string
  previousVersion: string | null
}

export function versionTarget(agent: AgentDetail): VersionTarget {
  return {
    id: agent.id,
    name: agent.name,
    previousVersion: agent.latest_version?.version ?? agent.version ?? null,
  }
}

export function draftFromAgent(agent: AgentDetail): PublishFormData {
  return {
    ...DEFAULT_FORM_DATA,
    package: {
      ...DEFAULT_FORM_DATA.package,
      name: agent.name,
      description: agent.description,
      type: agent.agent_type,
      category: agent.category as CategoryId,
      tags: agent.tags ?? [],
    },
    run: { ...DEFAULT_FORM_DATA.run, runtime: agent.runtime as RuntimeId },
    permissions:
      agent.latest_version?.permissions ?? DEFAULT_FORM_DATA.permissions,
  }
}
