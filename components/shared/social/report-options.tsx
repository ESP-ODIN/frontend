// Choix du motif de signalement d'un post ou d'un commentaire (spam, abus, autre).

"use client"

import { useState } from "react"
import { Check, Flag } from "lucide-react"

import type { ReportReason } from "@/lib/social/types"

const REASONS: { id: ReportReason; label: string }[] = [
  { id: "spam", label: "Spam" },
  { id: "abuse", label: "Abuse or harassment" },
  { id: "other", label: "Something else" },
]

type ReportOptionsProps = {
  // Renvoie un message d'erreur, ou null si le signalement est parti.
  onReport: (reason: ReportReason) => Promise<string | null>
}

export function ReportOptions({ onReport }: ReportOptionsProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle")
  const [error, setError] = useState<string | null>(null)

  if (status === "sent")
    return (
      <p
        role="status"
        className="flex items-center gap-2 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400"
      >
        <Check className="size-4" /> Thanks, the moderators will take a look.
      </p>
    )

  async function report(reason: ReportReason) {
    setStatus("sending")
    setError(null)
    const failure = await onReport(reason)
    if (failure) {
      setError(failure)
      setStatus("idle")
      return
    }
    setStatus("sent")
  }

  return (
    <div className="flex flex-col">
      <p className="flex items-center gap-1.5 px-3 pt-2 pb-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
        <Flag className="size-3" /> Report
      </p>
      {REASONS.map((reason) => (
        <button
          key={reason.id}
          type="button"
          disabled={status === "sending"}
          onClick={() => report(reason.id)}
          className="rounded-lg px-3 py-1.5 text-left text-sm text-foreground transition-colors hover:bg-foreground/5 disabled:opacity-50"
        >
          {reason.label}
        </button>
      ))}
      {error && <p className="px-3 py-1.5 text-xs text-destructive">{error}</p>}
    </div>
  )
}
