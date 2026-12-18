// Statut de revue d'un agent ou d'une version : en revue, publié ou refusé.

import type { PublicationStatus } from "@/lib/agents/types"
import { cn } from "@/lib/utils"

const STATUS: Record<PublicationStatus, { label: string; className: string }> =
  {
    pending_review: {
      label: "In review",
      className: "bg-amber-400/15 text-amber-800 dark:text-amber-300",
    },
    published: {
      label: "Published",
      className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    rejected: {
      label: "Rejected",
      className: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    },
  }

export function reviewStatusLabel(status: PublicationStatus): string {
  return STATUS[status]?.label ?? status
}

export function ReviewStatusBadge({
  status,
  className,
}: {
  status: PublicationStatus
  className?: string
}) {
  const { label, className: tone } = STATUS[status] ?? STATUS.pending_review
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase",
        tone,
        className
      )}
    >
      {label}
    </span>
  )
}
