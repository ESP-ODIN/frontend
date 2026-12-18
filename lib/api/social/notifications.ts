// Service social : notifications de la personne connectée et leur état de lecture.

import { apiRequest } from "@/lib/api/http"

export type ApiNotification = {
  id: string
  user_id: string
  type: string
  // JSON encodé en texte, propre à chaque type (comment : post_id, comment_id, author_id).
  payload_json: string | null
  is_read: boolean
  created_at: string | null
}

type ApiNotificationsPage = {
  notifications: ApiNotification[] | null
  unread_count: number
}

export type NotificationsPage = {
  notifications: ApiNotification[]
  unreadCount: number
}

// L'API plafonne la page à 100.
export const NOTIFICATIONS_PAGE_SIZE = 30
const TIMEOUT_MS = 4000

function social<T>(
  path: string,
  token: string,
  method?: "POST" | "PATCH"
): Promise<T> {
  return apiRequest<T>("social", path, {
    method,
    token,
    timeoutMs: TIMEOUT_MS,
  })
}

// Du plus récent au plus ancien ; unread_count compte toutes les non lues, quelle que soit la page.
export async function getMyNotifications(
  token: string,
  { limit = NOTIFICATIONS_PAGE_SIZE, offset = 0 } = {}
): Promise<NotificationsPage> {
  const page = await social<ApiNotificationsPage>(
    `/notifications?limit=${limit}&offset=${offset}`,
    token
  )
  return {
    notifications: page.notifications ?? [],
    unreadCount: page.unread_count,
  }
}

export async function getUnreadNotificationCount(
  token: string
): Promise<number> {
  const page = await getMyNotifications(token, { limit: 1 })
  return page.unreadCount
}

// Idempotent : une notification déjà lue renvoie aussi 204.
export function markNotificationRead(
  notificationId: string,
  token: string
): Promise<void> {
  return social(
    `/notifications/${encodeURIComponent(notificationId)}/read`,
    token,
    "PATCH"
  )
}

export function markAllNotificationsRead(token: string): Promise<void> {
  return social("/notifications/read-all", token, "POST")
}

export function parseNotificationPayload(
  notification: ApiNotification
): Record<string, unknown> {
  if (!notification.payload_json) return {}
  try {
    const payload: unknown = JSON.parse(notification.payload_json)
    return payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}
