// Notifications de la personne connectée et nombre de non lues.

"use client"

import { useEffect, useState, useSyncExternalStore } from "react"

import {
  getReadAt,
  markAllRead,
  onNotificationsChange,
} from "@/lib/api/social/notification-reads"
import { loadNotificationsAction } from "@/lib/social/notification-actions"
import { isUnread, type AppNotification } from "@/lib/social/notifications"

export function useNotifications(enabled = true) {
  const [items, setItems] = useState<AppNotification[] | null>(null)
  const readAt = useSyncExternalStore(onNotificationsChange, getReadAt, () => 0)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    loadNotificationsAction().then((result) => {
      if (!cancelled) setItems(result)
    })
    return () => {
      cancelled = true
    }
  }, [enabled])

  const unread = (items ?? []).filter((item) => isUnread(item, readAt)).length
  return { items, readAt, unread, markAllRead }
}
