// Chiffres calculés sur une liste d'agents.

import type { Agent } from "@/lib/agents/types"

export function countAuthors(agents: Agent[]): number {
  return new Set(agents.map((agent) => agent.creator_id)).size
}

export function averageSecurityScore(agents: Agent[]): number | null {
  const scores = agents.flatMap((agent) =>
    agent.security_score === undefined ? [] : [agent.security_score]
  )
  if (scores.length === 0) return null
  return scores.reduce((sum, score) => sum + score, 0) / scores.length
}

export function formatSecurityScore(score: number | null | undefined): string {
  return score === null || score === undefined ? "—" : `${Math.round(score)}%`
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
