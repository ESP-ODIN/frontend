// Filtres et tri de la marketplace (catégorie, type, runtime, date).

import type { Agent, AgentRecency } from "@/lib/agents/types"

export type MarketplaceFilters = {
  categories: string[]
  agent_types: string[]
  runtimes: string[]
  updates: string[]
}

export const emptyFilters: MarketplaceFilters = {
  categories: [],
  agent_types: [],
  runtimes: [],
  updates: [],
}

export function countActiveFilters(filters: MarketplaceFilters) {
  return (
    filters.categories.length +
    filters.agent_types.length +
    filters.runtimes.length +
    filters.updates.length
  )
}

export function hasActiveFilters(filters: MarketplaceFilters) {
  return (
    filters.categories.length > 0 ||
    filters.agent_types.length > 0 ||
    filters.runtimes.length > 0 ||
    filters.updates.length > 0
  )
}

const recencyRank: Record<AgentRecency, number> = {
  "last-24h": 0,
  "last-week": 1,
  "last-month": 2,
}

const DAY_MS = 24 * 60 * 60 * 1000

export function getRecency(updatedAt: string): AgentRecency {
  const elapsed = Date.now() - new Date(updatedAt).getTime()
  if (elapsed <= DAY_MS) return "last-24h"
  if (elapsed <= 7 * DAY_MS) return "last-week"
  return "last-month"
}

export function matchesRecency(agent: Agent, selected: string[]) {
  if (selected.length === 0) return true
  const recency = getRecency(agent.updated_at)
  return selected.some(
    (bucket) => recencyRank[recency] <= recencyRank[bucket as AgentRecency]
  )
}

export function filterAgents(agents: Agent[], filters: MarketplaceFilters) {
  return agents.filter((agent) => {
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(agent.category)
    )
      return false
    if (
      filters.agent_types.length > 0 &&
      !filters.agent_types.includes(agent.agent_type)
    )
      return false
    if (
      filters.runtimes.length > 0 &&
      !filters.runtimes.includes(agent.runtime)
    )
      return false
    if (!matchesRecency(agent, filters.updates)) return false
    return true
  })
}

// Agents qui passent tous les filtres sauf ceux de la section `key` : sert à
// afficher, pour chaque option, le nombre de résultats si on la coche.
export function facetAgents(
  agents: Agent[],
  filters: MarketplaceFilters,
  key: keyof MarketplaceFilters
) {
  return filterAgents(agents, { ...filters, [key]: [] })
}

export type MarketplaceSort =
  "relevance" | "installs" | "newest" | "rating" | "updated"

export const SORT_OPTIONS: { id: MarketplaceSort; label: string }[] = [
  { id: "relevance", label: "Best match" },
  { id: "installs", label: "Most installed" },
  { id: "newest", label: "Newest" },
  { id: "rating", label: "Top rated" },
  { id: "updated", label: "Recently updated" },
]

const SORTERS: Record<
  Exclude<MarketplaceSort, "relevance">,
  (a: Agent, b: Agent) => number
> = {
  installs: (a, b) => b.downloads_count - a.downloads_count,
  newest: (a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""),
  rating: (a, b) =>
    (b.rating ?? 0) - (a.rating ?? 0) ||
    (b.reviews_count ?? 0) - (a.reviews_count ?? 0),
  updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
}

export function sortAgents(agents: Agent[], sort: MarketplaceSort): Agent[] {
  return sort === "relevance" ? agents : [...agents].sort(SORTERS[sort])
}
