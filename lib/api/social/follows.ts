// Mock : personnes suivies, en attendant PUT/DELETE /users/:id/follow dans l'API social.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:creator-follows:v1"
const CHANGE_EVENT = "odin:follows-changed"

type FollowedUsers = Record<string, number>

function save(followed: FollowedUsers) {
  writeMock(STORAGE_KEY, followed)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export async function getFollowingIds(): Promise<string[]> {
  return Object.keys(readMock<FollowedUsers>(STORAGE_KEY, {}))
}

export async function isFollowing(userId: string): Promise<boolean> {
  return userId in readMock<FollowedUsers>(STORAGE_KEY, {})
}

export async function followUser(userId: string): Promise<boolean> {
  const followed = readMock<FollowedUsers>(STORAGE_KEY, {})
  followed[userId] ??= Date.now()
  save(followed)
  return true
}

export async function unfollowUser(userId: string): Promise<boolean> {
  const followed = readMock<FollowedUsers>(STORAGE_KEY, {})
  delete followed[userId]
  save(followed)
  return false
}

export function onFollowsChange(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}
