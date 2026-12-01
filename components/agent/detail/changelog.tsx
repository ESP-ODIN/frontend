// Onglet Changelog de la fiche agent : les nouveautés de la dernière version.

import { History } from "lucide-react"

import type { AgentDetail } from "@/lib/agents/types"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

export function AgentChangelog({ agent }: { agent: AgentDetail }) {
  const latest = agent.latest_version

  if (!latest) {
    return (
      <p className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border/70 px-4 py-10 text-sm text-muted-foreground">
        <DevMark kind="missing" note={API_GAPS.catalog.latestVersion} />
        No version information yet.
      </p>
    )
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-muted/30 p-5">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="flex items-center gap-2 font-mono text-lg font-bold text-foreground">
          <History aria-hidden className="size-4 text-primary" />v
          {latest.version}
        </h3>
        <span className="text-sm text-muted-foreground">
          Released {dateFormatter.format(new Date(latest.published_at))}
        </span>
      </header>
      {latest.changelog ? (
        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/80">
          {latest.changelog}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          No changelog for this version.
        </p>
      )}
    </article>
  )
}
