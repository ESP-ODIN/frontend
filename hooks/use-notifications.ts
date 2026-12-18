// Notifications de la personne connectée et nombre de non lues, partagé entre la cloche et la page.

"use client"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"

import {
  loadNotificationsAction,
  loadUnreadCountAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/social/notification-actions"
import type { AppNotification } from "@/lib/social/notifications"

const REFRESH_MS = 60_000

// Nombre de non lues : une seule valeur pour toute la page, pour que la cloche
// suive ce qui est lu depuis la liste.
let unreadCount: number | null = null
const listeners = new Set<() => void>()

function setUnreadCount(value: number | null) {
  unreadCount = value === null ? null : Math.max(0, value)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function useUnreadCount(): number {
  return (
    useSyncExternalStore(
      subscribe,
      () => unreadCount,
      () => null
    ) ?? 0
  )
}

// Cloche : relit le nombre au montage, au retour sur l'onglet et chaque minute.
export function useUnreadNotifications(enabled = true): number {
  const count = useUnreadCount()

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const refresh = () => {
      if (document.visibilityState !== "visible") return
      // Échec réseau ou serveur relancé : on garde le dernier nombre connu.
      loadUnreadCountAction()
        .then((value) => {
          if (!cancelled && value !== null) setUnreadCount(value)
        })
        .catch(() => {})
    }
    refresh()
    const timer = window.setInterval(refresh, REFRESH_MS)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [enabled])

  return count
}

type ListState = {
  items: AppNotification[]
  nextOffset: number | null
}

export function useNotifications() {
  const unread = useUnreadCount()
  const [list, setList] = useState<ListState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadNotificationsAction()
      .catch(() => ({
        ok: false as const,
        error: "Unable to load your notifications. Please try again.",
      }))
      .then((result) => {
        if (cancelled) return
        if (!result.ok) {
          setError(result.error)
          setList({ items: [], nextOffset: null })
          return
        }
        setList({
          items: result.data.items,
          nextOffset: result.data.nextOffset,
        })
        setUnreadCount(result.data.unread)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const nextOffset = list?.nextOffset ?? null

  const loadMore = useCallback(async () => {
    if (nextOffset === null || loadingMore) return
    setLoadingMore(true)
    const result = await loadNotificationsAction(nextOffset).catch(() => ({
      ok: false as const,
      error: "Unable to load more notifications. Please try again.",
    }))
    setLoadingMore(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setList((current) => ({
      items: [
        ...(current?.items ?? []),
        ...result.data.items.filter(
          (item) => !current?.items.some(({ id }) => id === item.id)
        ),
      ],
      nextOffset: result.data.nextOffset,
    }))
    setUnreadCount(result.data.unread)
  }, [nextOffset, loadingMore])

  const markRead = useCallback(
    (id: string) => {
      const item = list?.items.find((notification) => notification.id === id)
      if (!item || item.read) return
      setList((current) =>
        current
          ? {
              ...current,
              items: current.items.map((notification) =>
                notification.id === id
                  ? { ...notification, read: true }
                  : notification
              ),
            }
          : current
      )
      setUnreadCount((unreadCount ?? 1) - 1)
      markNotificationReadAction(id).catch(() => {})
    },
    [list]
  )

  const markAllRead = useCallback(async () => {
    const previous = list
    const previousCount = unreadCount
    setList((current) =>
      current
        ? {
            ...current,
            items: current.items.map((item) => ({ ...item, read: true })),
          }
        : current
    )
    setUnreadCount(0)
    const result = await markAllNotificationsReadAction().catch(() => ({
      ok: false as const,
      error: "Unable to mark them as read. Please try again.",
    }))
    if (!result.ok) {
      setList(previous)
      setUnreadCount(previousCount)
      setError(result.error)
    }
  }, [list])

  return {
    items: list?.items ?? null,
    hasMore: nextOffset !== null,
    unread,
    error,
    loadingMore,
    loadMore,
    markRead,
    markAllRead,
  }
}
