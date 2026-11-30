// Agents qui ressemblent le plus à un agent donné.

import type { Agent } from "@/lib/agents/types"

const SIMILAR_AGENTS_LIMIT = 3

function similarityScore(agent: Agent, other: Agent): number {
  const sharedTags = (other.tags ?? []).filter((tag) =>
    agent.tags?.includes(tag)
  ).length
  return (
    Number(other.category === agent.category) +
    Number(other.agent_type === agent.agent_type) +
    Number(other.runtime === agent.runtime) +
    sharedTags
  )
}

export function findSimilarAgents(agent: Agent, catalog: Agent[]): Agent[] {
  return catalog
    .filter((other) => other.id !== agent.id)
    .map((other) => ({ other, score: similarityScore(agent, other) }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.other.downloads_count - a.other.downloads_count
    )
    .slice(0, SIMILAR_AGENTS_LIMIT)
    .map(({ other }) => other)
}
