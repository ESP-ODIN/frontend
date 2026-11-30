import type { Agent, AgentType } from "@/lib/agents/types"
import type { CategoryId } from "@/lib/data/categories"

/** Statistiques globales d'un créateur, calculées sur ses agents publiés. */
export type CreatorStats = {
  agentsCount: number
  installs: number
  /** Installs moyens par agent, arrondis. */
  averageInstalls: number
  officialPicks: number
  /** Son agent le plus installé, null s'il n'a rien publié. */
  topAgent: Agent | null
  /** Catégories couvertes, la plus fournie d'abord. */
  categories: { id: CategoryId; count: number }[]
  types: { id: AgentType; count: number }[]
  /** ISO 8601 : premier agent publié et dernière mise à jour. */
  firstPublishedAt?: string
  lastUpdatedAt?: string
}

function countBy<K extends string>(
  agents: Agent[],
  key: (agent: Agent) => K
): { id: K; count: number }[] {
  const counts = new Map<K, number>()
  for (const agent of agents)
    counts.set(key(agent), (counts.get(key(agent)) ?? 0) + 1)
  return [...counts]
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
}

export function getCreatorStats(agents: Agent[]): CreatorStats {
  const installs = agents.reduce((sum, agent) => sum + agent.downloads_count, 0)
  const created = agents
    .map((agent) => agent.created_at)
    .filter((date): date is string => !!date)
    .sort()
  const updated = agents.map((agent) => agent.updated_at).sort()

  return {
    agentsCount: agents.length,
    installs,
    averageInstalls: agents.length ? Math.round(installs / agents.length) : 0,
    officialPicks: agents.filter((agent) => agent.is_official_pick).length,
    topAgent: agents.reduce<Agent | null>(
      (best, agent) =>
        !best || agent.downloads_count > best.downloads_count ? agent : best,
      null
    ),
    categories: countBy(agents, (agent) => agent.category),
    types: countBy(agents, (agent) => agent.agent_type),
    firstPublishedAt: created[0],
    lastUpdatedAt: updated.at(-1),
  }
}
