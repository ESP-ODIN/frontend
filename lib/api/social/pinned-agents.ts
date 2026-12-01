// Mock : agents épinglés sur un profil, en attendant GET/PUT /profiles/{userId}/pinned-agents.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:pinned-agents:v1"
const CHANGE_EVENT = "odin:pins-changed"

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
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return agentIds
}

export function onPinsChange(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}
