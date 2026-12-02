// Action serveur : les notifications de la personne connectée.

"use server"

import { getNotifications } from "@/lib/api/social/notifications"
import { getSessionAccount, getSessionToken } from "@/lib/auth/session"
import type { AppNotification } from "@/lib/social/notifications"

export async function loadNotificationsAction(): Promise<AppNotification[]> {
  const [account, token] = await Promise.all([
    getSessionAccount(),
    getSessionToken(),
  ])
  return account && token ? getNotifications(account.id, token) : []
}
