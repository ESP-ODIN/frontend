// Squelette de chargement du profil social.

import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading the profile"
      className="mx-auto flex max-w-3xl animate-in flex-col gap-8 py-6 duration-500 fade-in-0 lg:py-8"
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <Skeleton className="size-20 shrink-0 rounded-full" />
        <div className="flex w-full flex-col items-center gap-3 sm:items-start">
          <Skeleton className="h-8 w-48" />
          <div className="flex gap-8">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-10 w-14" />
            ))}
          </div>
          <Skeleton className="h-4 w-72 max-w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        </div>
      </div>
      <Skeleton className="h-px w-full" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-36 rounded-2xl" />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  )
}
