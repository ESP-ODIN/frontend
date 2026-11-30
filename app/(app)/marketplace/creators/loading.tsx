// Squelette de chargement de l'annuaire des créateurs.

import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading the creators"
      className="flex animate-in flex-col gap-10 duration-500 fade-in-0"
    >
      <Skeleton className="-mb-2 h-10 w-52 self-center rounded-xl" />
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
        <div className="flex flex-col gap-5">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-12 w-72 sm:h-14 sm:w-[28rem]" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex justify-center gap-8 lg:justify-start">
          {Array.from({ length: 3 }, (_, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-2 lg:items-start"
            >
              <Skeleton className="h-6 w-14" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <Skeleton className="h-11 w-full rounded-xl sm:max-w-sm" />
        <Skeleton className="h-11 w-full rounded-xl sm:w-64" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="flex animate-in flex-col gap-5 rounded-2xl border border-muted/40 bg-background-100 p-6 fade-in-0 [animation-fill-mode:both] slide-in-from-bottom-2"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-11 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }, (_, j) => (
                <Skeleton key={j} className="h-14 rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-16 rounded-xl" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  )
}
