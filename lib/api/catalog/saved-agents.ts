// Mock : agents enregistrés, en attendant une route de favoris dans l'API marketplace.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:saved-agents:v1"

function readIds(): string[] {
  return readMock<string[]>(STORAGE_KEY, [])
}

export async function isAgentSaved(agentId: string): Promise<boolean> {
  return readIds().includes(agentId)
}

export async function saveAgent(agentId: string): Promise<boolean> {
  writeMock(STORAGE_KEY, [...new Set([...readIds(), agentId])])
  return true
}

export async function unsaveAgent(agentId: string): Promise<boolean> {
  writeMock(
    STORAGE_KEY,
    readIds().filter((id) => id !== agentId)
  )
  return false
}
