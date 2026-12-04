// Recherche d'agents et de tags, tolérante aux fautes de frappe.

import type { Agent } from "@/lib/agents/types"
import { getCategoryLabel } from "@/lib/agents/categories"
import { getRuntimeLabel } from "@/lib/publish/constants"

export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
}

export function tokenize(query: string): string[] {
  return normalize(query)
    .split(/[\s,]+/)
    .filter(Boolean)
}

type SearchField = { text: string; weight: number }

// "all" : tous les champs, pour la recherche globale (⌘K).
// "content" : nom, tags et description, pour la marketplace où les autres
// critères ont leurs propres filtres.
export type SearchFields = "all" | "content"

function searchFields(agent: Agent, scope: SearchFields): SearchField[] {
  if (scope === "content")
    return [
      { text: agent.name, weight: 10 },
      ...(agent.tags ?? []).map((tag) => ({ text: tag, weight: 8 })),
      { text: agent.description, weight: 1 },
    ]
  return [
    { text: agent.name, weight: 10 },
    ...(agent.tags ?? []).map((tag) => ({ text: tag, weight: 8 })),
    { text: getCategoryLabel(agent.category), weight: 4 },
    { text: agent.agent_type, weight: 3 },
    { text: getRuntimeLabel(agent.runtime), weight: 3 },
    { text: agent.creator_username ?? "", weight: 5 },
    { text: agent.creator_name ?? "", weight: 4 },
    { text: agent.creator_id, weight: 2 },
    { text: agent.description, weight: 1 },
  ]
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    }
    previous = current
  }
  return previous[b.length]
}

function typoBudget(token: string): number {
  if (token.length < 4) return 0
  return token.length <= 6 ? 1 : 2
}

function matchToken(token: string, text: string): number {
  const haystack = normalize(text)
  if (!haystack) return 0
  if (haystack === token) return 1

  const words = haystack.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  if (words.includes(token)) return 0.9
  if (words.some((word) => word.startsWith(token))) return 0.75
  if (haystack.includes(token)) return 0.5

  const budget = typoBudget(token)
  if (budget === 0) return 0
  const fuzzy = words.some(
    (word) =>
      levenshtein(token, word) <= budget ||
      (word.length > token.length &&
        levenshtein(token, word.slice(0, token.length)) <= budget)
  )
  return fuzzy ? 0.35 : 0
}

function scoreAgent(
  agent: Agent,
  tokens: string[],
  scope: SearchFields
): number | null {
  if (tokens.length === 0) return 0
  const fields = searchFields(agent, scope)
  let total = 0

  for (const token of tokens) {
    let best = 0
    for (const field of fields) {
      best = Math.max(best, matchToken(token, field.text) * field.weight)
    }
    if (best === 0) return null
    total += best
  }

  if (normalize(agent.name).startsWith(tokens.join(" "))) total += 5
  return total
}

function hasTags(agent: Agent, tags: string[]): boolean {
  const own = new Set((agent.tags ?? []).map(normalize))
  return tags.every((tag) => own.has(normalize(tag)))
}

export function scoreCreator(
  creator: { id: string; username?: string; name?: string },
  tokens: string[]
): number {
  if (tokens.length === 0) return 0
  const fields = [creator.username ?? "", creator.name ?? ""]
  const id = creator.id.toLowerCase()
  const scores = tokens.map((token) =>
    Math.max(
      token.length >= 3 && id.startsWith(token) ? 0.75 : 0,
      ...fields.map((field) => matchToken(token, field))
    )
  )
  return scores.every((score) => score > 0)
    ? scores.reduce((a, b) => a + b, 0)
    : 0
}

function creatorQueryTokens(query: string): string[] | null {
  const trimmed = query.trim()
  return trimmed.startsWith("@") ? tokenize(trimmed.slice(1)) : null
}

export function searchAgents(
  agents: Agent[],
  query: string,
  tags: string[],
  scope: SearchFields = "all"
): Agent[] {
  const withTags =
    tags.length > 0 ? agents.filter((agent) => hasTags(agent, tags)) : agents

  const creatorTokens = scope === "all" ? creatorQueryTokens(query) : null
  if (creatorTokens) {
    if (creatorTokens.length === 0) return withTags
    return withTags.filter(
      (agent) =>
        scoreCreator(
          {
            id: agent.creator_id,
            username: agent.creator_username,
            name: agent.creator_name,
          },
          creatorTokens
        ) > 0
    )
  }

  const tokens = tokenize(query)
  if (tokens.length === 0) return withTags

  return withTags
    .map((agent) => ({ agent, score: scoreAgent(agent, tokens, scope) }))
    .filter(
      (entry): entry is { agent: Agent; score: number } => entry.score !== null
    )
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.agent)
}

type TagCount = { tag: string; count: number }

export function collectTags(agents: Agent[]): TagCount[] {
  const counts = new Map<string, TagCount>()
  for (const agent of agents) {
    for (const tag of agent.tags ?? []) {
      const key = normalize(tag)
      const entry = counts.get(key)
      if (entry) entry.count++
      else counts.set(key, { tag, count: 1 })
    }
  }
  return [...counts.values()].sort(
    (a, b) => b.count - a.count || a.tag.localeCompare(b.tag)
  )
}

export function suggestTags(
  all: TagCount[],
  token: string,
  exclude: string[],
  limit = 5
): TagCount[] {
  const excluded = new Set(exclude.map(normalize))
  const available = all.filter((entry) => !excluded.has(normalize(entry.tag)))
  if (!token) return available.slice(0, limit)

  return available
    .map((entry) => ({ entry, score: matchToken(token, entry.tag) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.entry.count - a.entry.count)
    .slice(0, limit)
    .map(({ entry }) => entry)
}
