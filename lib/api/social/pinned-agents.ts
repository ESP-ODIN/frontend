// Mock : agents épinglés sur un profil, en attendant GET/PUT /profiles/{userId}/pinned-agents.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:pinned-agents:v1"

type PinsByUser = Record<string, string[]>

export async function getPinnedAgentIds(userId: string): Promise<string[]> {
  return readMock<PinsByUser>(STORAGE_KEY, {})[userId] ?? []
}

export async function setPinnedAgentIds(
  userId: string,
  agentIds: string[]
): Promise<string[]> {
  const all = readMock<PinsByUser>(STORAGE_KEY, {})
  all[userId] = agentIds
  writeMock(STORAGE_KEY, all)
  return agentIds
}
