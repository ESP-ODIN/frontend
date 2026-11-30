import type { Agent } from "@/lib/agents/types"
import { scoreCreator, tokenize } from "@/lib/agents/search"

/** Page publique d'un créateur. */
export function creatorHref(creatorId: string): string {
  return `/creators/${encodeURIComponent(creatorId)}`
}

/** "f572fbc1-0a1d-…" -> "f572fbc1", en attendant le pseudo du créateur dans l'API. */
export function shortCreatorId(creatorId: string): string {
  return creatorId.split("-")[0]
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const CREATOR_NAME_NOTE = "creator username: the API only returns creator_id, the start of the id is shown instead"

/** "@pseudo" si l'API le renvoie, sinon le début de l'id. */
export function creatorLabel(agent: Pick<Agent, "creator_id" | "creator_username">): string {
  return agent.creator_username ? `@${agent.creator_username}` : shortCreatorId(agent.creator_id)
}

export type Creator = {
  id: string
  username?: string
  name?: string
  agentCount: number
  installs: number
}

/**
 * Créateurs déduits du catalogue (il n'y a pas de route qui liste les créateurs) : un par
 * creator_id, avec son nombre d'agents et ses installs.
 */
export function collectCreators(agents: Agent[]): Creator[] {
  const byId = new Map<string, Creator>()
  for (const agent of agents) {
    const creator = byId.get(agent.creator_id) ?? { id: agent.creator_id, agentCount: 0, installs: 0 }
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

/**
 * Créateurs dont le pseudo, le nom ou l'id correspond à la recherche (un "@" en tête est ignoré),
 * les mieux classés d'abord puis ceux qui ont le plus d'agents.
 */
export function searchCreators<T extends Creator>(creators: T[], query: string, limit = 3): T[] {
  const tokens = tokenize(query.replace(/^@/, ""))
  if (tokens.length === 0) return []

  return creators
    .map((creator) => ({ creator, score: scoreCreator(creator, tokens) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.creator.agentCount - a.creator.agentCount)
    .slice(0, limit)
    .map(({ creator }) => creator)
}

/** Agent mis en avant sur la carte d'un créateur : juste ce qu'il faut pour l'afficher. */
export type CreatorTopAgent = Pick<Agent, "id" | "name" | "description" | "downloads_count" | "agent_type" | "is_official_pick">

export type CreatorSummary = Creator & {
  /** Son agent le plus téléchargé. */
  topAgent: CreatorTopAgent
  /** Rang par installs sur tout le catalogue, à partir de 1. */
  rank: number
  /** ISO 8601 : premier agent publié. */
  firstPublishedAt?: string
}

/**
 * Fiches de l'annuaire des créateurs, classées par installs (puis par nombre d'agents) : un
 * créateur par creator_id du catalogue, avec son agent le plus téléchargé.
 */
export function summarizeCreators(agents: Agent[]): CreatorSummary[] {
  const agentsByCreator = Map.groupBy(agents, (agent) => agent.creator_id)

  return collectCreators(agents)
    .map((creator) => {
      const own = agentsByCreator.get(creator.id) ?? []
      const top = own.reduce((best, agent) => (agent.downloads_count > best.downloads_count ? agent : best))
      const firstPublishedAt = own
        .map((agent) => agent.created_at)
        .filter((date): date is string => !!date)
        .sort()[0]
      return {
        ...creator,
        topAgent: {
          id: top.id,
          name: top.name,
          description: top.description,
          downloads_count: top.downloads_count,
          agent_type: top.agent_type,
          is_official_pick: top.is_official_pick,
        },
        rank: 0,
        firstPublishedAt,
      }
    })
    .sort((a, b) => b.installs - a.installs || b.agentCount - a.agentCount)
    .map((creator, index) => ({ ...creator, rank: index + 1 }))
}
