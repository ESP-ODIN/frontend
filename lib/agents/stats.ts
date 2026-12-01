// Chiffres calculés sur une liste d'agents.

import type { Agent } from "@/lib/agents/types"

export function countAuthors(agents: Agent[]): number {
  return new Set(agents.map((agent) => agent.creator_id)).size
}

export function secureRate(agents: Agent[]): number {
  if (agents.length === 0) return 100
  return (agents.filter((agent) => agent.secure).length / agents.length) * 100
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function pickRandomAgents(agents: Agent[], count: number): Agent[] {
  const [first] = shuffle(agents.filter((agent) => agent.featured))
  const rest = shuffle(agents.filter((agent) => agent !== first))
  return (first ? [first, ...rest] : rest).slice(0, count)
}
