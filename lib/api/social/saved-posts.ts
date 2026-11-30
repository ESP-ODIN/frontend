// Mock : posts enregistrés.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const STORAGE_KEY = "odin:saved-posts:v1"

export function readSavedPosts(): Set<string> {
  return new Set(readMock<string[]>(STORAGE_KEY, []))
}

export function writeSavedPosts(ids: Set<string>) {
  writeMock(STORAGE_KEY, [...ids])
}
