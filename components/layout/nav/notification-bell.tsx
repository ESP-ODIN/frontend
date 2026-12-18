// Cloche de la barre de navigation : lien vers les notifications avec le nombre de non lues.

"use client"

import Link from "next/link"
import { Bell } from "lucide-react"

import { ACCOUNT_ROUTES } from "@/lib/navigation/routes"
import { useUnreadNotifications } from "@/hooks/use-notifications"

const MAX_BADGE = 99

export function NotificationBell() {
  const unread = useUnreadNotifications()
  const label =
    unread === 0 ? "Notifications" : `Notifications (${unread} unread)`

  return (
    <Link
      href={ACCOUNT_ROUTES.notifications}
      aria-label={label}
      title={label}
      className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Bell className="size-4" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] leading-none font-bold text-primary-foreground ring-2 ring-background">
          {unread > MAX_BADGE ? `${MAX_BADGE}+` : unread}
        </span>
      )}
    </Link>
  )
}
