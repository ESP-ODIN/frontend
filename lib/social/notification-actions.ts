// Action serveur : les notifications de la personne connectée.

"use server"

import { getNotifications } from "@/lib/api/social/notifications"
import { getSessionAccount } from "@/lib/auth/session"
import type { AppNotification } from "@/lib/social/notifications"

export async function loadNotificationsAction(): Promise<AppNotification[]> {
  const account = await getSessionAccount()
  return account ? getNotifications(account.id) : []
}
