// Date relative (« 18h ago ») avec la date complète au survol.
//
// Le serveur et le navigateur n'ont ni la même heure courante ni le même
// fuseau horaire : on rend d'abord ce que le serveur a rendu, puis, une fois la
// page hydratée, la date locale et une durée recalculée.

"use client"

import { useSyncExternalStore } from "react"

import { formatTimeAgo } from "@/lib/format/time-ago"

const noopSubscribe = () => () => {}

function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )
}

type TimeAgoProps = {
  date: string
  className?: string
}

export function TimeAgo({ date, className }: TimeAgoProps) {
  const hydrated = useHydrated()
  return (
    <time
      dateTime={date}
      title={hydrated ? new Date(date).toLocaleString("en-US") : undefined}
      className={className}
      // La durée peut changer d'une unité entre le rendu serveur et
      // l'hydratation ; elle est recalculée juste après.
      suppressHydrationWarning
    >
      {formatTimeAgo(date)}
    </time>
  )
}
