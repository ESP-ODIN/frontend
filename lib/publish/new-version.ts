// Brouillon de nouvelle version : le formulaire prérempli avec l'agent déjà publié.

import type { AgentDetail } from "@/lib/agents/types"
import type { CategoryId } from "@/lib/agents/categories"
import { versionSource } from "@/lib/agents/source"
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

// Dépôt de la dernière version, sur sa branche par défaut (HEAD) plutôt que sur l'ancien commit.
function latestRepoUrl(agent: AgentDetail): string {
  const latest = agent.latest_version
  const source = versionSource(latest?.repo_link, latest?.subdir)
  if (!source) return ""
  return latest?.subdir
    ? `${source.repoUrl}/tree/HEAD/${latest.subdir}`
    : source.repoUrl
}

export function draftFromAgent(agent: AgentDetail): PublishFormData {
  return {
    ...DEFAULT_FORM_DATA,
    source: { ...DEFAULT_FORM_DATA.source, repoUrl: latestRepoUrl(agent) },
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
