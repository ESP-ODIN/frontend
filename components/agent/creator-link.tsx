// Lien vers le créateur d'un agent.

import Link from "next/link"

import type { Agent } from "@/lib/agents/types"
import { creatorLabel } from "@/lib/agents/creator"
import { cn } from "@/lib/utils"
import { creatorHref } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"

type CreatorLinkProps = {
  agent: Pick<Agent, "creator_id" | "creator_username">
  className?: string
}

export function CreatorLink({ agent, className }: CreatorLinkProps) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1", className)}>
      <span className="shrink-0">by</span>
      <Link
        href={creatorHref(agent.creator_id)}
        className="relative z-10 truncate rounded-sm font-medium text-foreground/80 underline-offset-2 transition-colors hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {creatorLabel(agent)}
      </Link>
      {!agent.creator_username && (
        <DevMark
          kind="missing"
          note={API_GAPS.catalog.creatorUsername}
          className="relative z-10"
        />
      )}
    </span>
  )
}
