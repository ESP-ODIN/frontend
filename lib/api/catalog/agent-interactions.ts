// Mock : like, dislike et save d'un agent.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:agent-interactions:v2"

export type AgentInteractions = {
  liked: boolean
  disliked: boolean
  saved: boolean
}

export const NO_INTERACTIONS: AgentInteractions = {
  liked: false,
  disliked: false,
  saved: false,
}

function readAll(): Record<string, AgentInteractions> {
  return readMock<Record<string, AgentInteractions>>(STORAGE_KEY, {})
}

async function save(
  agentId: string,
  change: Partial<AgentInteractions>
): Promise<AgentInteractions> {
  const all = readAll()
  const next = { ...NO_INTERACTIONS, ...all[agentId], ...change }
  all[agentId] = next
  writeMock(STORAGE_KEY, all)
  return next
}

export async function getAgentInteractions(
  agentId: string
): Promise<AgentInteractions> {
  const { liked, disliked, saved } = {
    ...NO_INTERACTIONS,
    ...readAll()[agentId],
  }
  return { liked, disliked, saved }
}

export const likeAgent = (id: string) =>
  save(id, { liked: true, disliked: false })
export const unlikeAgent = (id: string) => save(id, { liked: false })
export const dislikeAgent = (id: string) =>
  save(id, { disliked: true, liked: false })
export const undislikeAgent = (id: string) => save(id, { disliked: false })
export const saveAgent = (id: string) => save(id, { saved: true })
export const unsaveAgent = (id: string) => save(id, { saved: false })
