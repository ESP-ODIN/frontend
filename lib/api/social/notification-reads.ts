// Mock : date de dernière lecture des notifications, en attendant PATCH /notifications/read.

import { readMock, writeMock } from "@/lib/api/mock-storage"

const READ_KEY = "odin:notifications-read-at:v1"
const CHANGE_EVENT = "odin:notifications-changed"

export function getReadAt(): number {
  return readMock<number>(READ_KEY, 0)
}

export function markAllRead() {
  writeMock(READ_KEY, Date.now())
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function onNotificationsChange(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}
