// Créateurs déduits du catalogue : regroupement, nom affiché, recherche.

import type { Agent } from "@/lib/agents/types"
import { scoreCreator, tokenize } from "@/lib/agents/search"

export function shortCreatorId(creatorId: string): string {
  return creatorId.split("-")[0]
}

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function creatorLabel(
  agent: Pick<Agent, "creator_id" | "creator_username">
): string {
  return agent.creator_username
    ? `@${agent.creator_username}`
    : shortCreatorId(agent.creator_id)
}

export type Creator = {
  id: string
  username?: string
  name?: string
  agentCount: number
  installs: number
}

export function collectCreators(agents: Agent[]): Creator[] {
  const byId = new Map<string, Creator>()
  for (const agent of agents) {
    const creator = byId.get(agent.creator_id) ?? {
      id: agent.creator_id,
      agentCount: 0,
      installs: 0,
    }
    creator.agentCount += 1
    creator.installs += agent.downloads_count
    creator.username ??= agent.creator_username
    creator.name ??= agent.creator_name
    byId.set(agent.creator_id, creator)
  }
  return [...byId.values()]
}

export function creatorDisplayName(creator: Creator): string {
  return creator.username ? `@${creator.username}` : shortCreatorId(creator.id)
}

export function searchCreators<T extends Creator>(
  creators: T[],
  query: string,
  limit = 3
): T[] {
  const tokens = tokenize(query.replace(/^@/, ""))
  if (tokens.length === 0) return []

  return creators
    .map((creator) => ({ creator, score: scoreCreator(creator, tokens) }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) => b.score - a.score || b.creator.agentCount - a.creator.agentCount
    )
    .slice(0, limit)
    .map(({ creator }) => creator)
}
