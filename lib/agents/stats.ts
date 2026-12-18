// Chiffres calculés sur une liste d'agents.

import type { Agent } from "@/lib/agents/types"

export function countAuthors(agents: Agent[]): number {
  return new Set(agents.map((agent) => agent.creator_id)).size
}

// Agents dont la dernière version a été jugée sûre par la revue de la marketplace.
export function countSecure(agents: Agent[]): number {
  return agents.filter((agent) => agent.secure).length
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
  const [first] = shuffle(agents.filter((agent) => agent.spotlight))
  const rest = shuffle(agents.filter((agent) => agent !== first))
  return (first ? [first, ...rest] : rest).slice(0, count)
}
