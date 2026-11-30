// Mock : créateurs suivis.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:creator-follows:v1"

type FollowedCreators = Record<string, number>

export async function getFollowedCreatorIds(): Promise<string[]> {
  return Object.keys(readMock<FollowedCreators>(STORAGE_KEY, {}))
}

export async function isFollowingCreator(creatorId: string): Promise<boolean> {
  return creatorId in readMock<FollowedCreators>(STORAGE_KEY, {})
}

export async function followCreator(creatorId: string): Promise<boolean> {
  const followed = readMock<FollowedCreators>(STORAGE_KEY, {})
  followed[creatorId] ??= Date.now()
  writeMock(STORAGE_KEY, followed)
  return true
}

export async function unfollowCreator(creatorId: string): Promise<boolean> {
  const followed = readMock<FollowedCreators>(STORAGE_KEY, {})
  delete followed[creatorId]
  writeMock(STORAGE_KEY, followed)
  return false
}
