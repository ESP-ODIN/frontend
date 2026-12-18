// Mes publications pas encore en ligne : versions en revue ou refusées, et agents créés sans version.

import { getAgentVersions } from "@/lib/api/catalog/agents"
import type { Agent, AgentType } from "@/lib/agents/types"

export type SubmissionStatus = "pending_review" | "rejected" | "draft"

export type Submission = {
  id: string
  agentId: string
  name: string
  // null : l'agent existe mais aucune version n'a été publiée (publication interrompue).
  version: string | null
  type: AgentType
  category: string
  runtime: string
  submittedAt: string
  status: SubmissionStatus
  // Première version de l'agent, qui n'est pas encore sur la marketplace.
  firstRelease: boolean
}

export async function getSubmissions(agents: Agent[]): Promise<Submission[]> {
  const perAgent = await Promise.all(
    agents.map(async (agent): Promise<Submission[]> => {
      const versions = await getAgentVersions(agent.name).catch(() => null)
      const base = {
        agentId: agent.id,
        name: agent.name,
        type: agent.agent_type,
        category: agent.category,
        runtime: agent.runtime,
        firstRelease: agent.publication_status !== "published",
      }
      if (versions?.length === 0)
        return [
          {
            ...base,
            id: agent.id,
            version: null,
            submittedAt: agent.created_at ?? agent.updated_at,
            status: "draft",
          },
        ]
      return (versions ?? []).flatMap((version) =>
        version.review_status === "pending_review" ||
        version.review_status === "rejected"
          ? [
              {
                ...base,
                id: version.id ?? `${agent.id}@${version.version}`,
                version: version.version,
                submittedAt: version.published_at ?? agent.updated_at,
                status: version.review_status,
              },
            ]
          : []
      )
    })
  )
  return perAgent
    .flat()
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}
