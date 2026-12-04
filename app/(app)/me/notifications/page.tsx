// Mes notifications : likes, commentaires, mentions, abonnés, avis et nouvelles versions.

import type { Metadata } from "next"

import { NotificationsList } from "@/components/pages/notifications/notifications-list"

export const metadata: Metadata = {
  title: "Notifications — Odin",
}

export default function Page() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-6 lg:py-8">
      <NotificationsList />
    </div>
  )
}
