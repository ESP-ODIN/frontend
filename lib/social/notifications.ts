// Types des notifications et lien vers ce qu'elles concernent.

import { agentHref, ROUTES, userHref } from "@/lib/navigation/routes"

export type NotificationKind =
  "like" | "comment" | "mention" | "follow" | "review" | "version"

export type AppNotification = {
  id: string
  kind: NotificationKind
  actor: { id: string; label: string }
  agent?: { id: string; name: string }
  rating?: number
  excerpt?: string
  createdAt: string
}

export const NOTIFICATION_FILTERS: {
  id: "all" | "social" | "agents"
  label: string
  kinds: NotificationKind[]
}[] = [
  {
    id: "all",
    label: "All",
    kinds: ["like", "comment", "mention", "follow", "review", "version"],
  },
  {
    id: "social",
    label: "Community",
    kinds: ["like", "comment", "mention", "follow"],
  },
  { id: "agents", label: "Agents", kinds: ["review", "version"] },
]

export function notificationHref(notification: AppNotification): string {
  if (notification.agent) return agentHref(notification.agent.id)
  if (notification.kind === "follow") return userHref(notification.actor.id)
  return ROUTES.community
}

export function isUnread(notification: AppNotification, readAt: number) {
  return Date.parse(notification.createdAt) > readAt
}
