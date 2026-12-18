// Onglet Changelog de la fiche agent : l'historique des versions, la plus récente en premier.

import { History } from "lucide-react"

import type { AgentDetail, AgentVersion } from "@/lib/agents/types"
import { formatBytes } from "@/lib/format/bytes"

import { ReviewStatusBadge } from "@/components/shared/agent/review-status-badge"

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

function VersionEntry({
  version,
  latest,
}: {
  version: AgentVersion
  latest: boolean
}) {
  return (
    <li className="relative flex flex-col gap-2 pb-8 pl-7 last:pb-0">
      <span
        aria-hidden
        className="absolute top-0 bottom-0 left-[7px] w-px bg-border/70 group-last:hidden"
      />
      <span
        aria-hidden
        className={
          latest
            ? "absolute top-1 left-0 size-[15px] rounded-full border-4 border-background bg-primary ring-1 ring-primary"
            : "absolute top-1 left-0 size-[15px] rounded-full border-4 border-background bg-muted ring-1 ring-border"
        }
      />
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="font-mono text-lg font-bold text-foreground">
          v{version.version}
        </h3>
        {latest && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-primary uppercase">
            Latest
          </span>
        )}
        {version.published_at && (
          <span className="text-sm text-muted-foreground">
            {dateFormatter.format(new Date(version.published_at))}
          </span>
        )}
        {version.review_status && version.review_status !== "published" && (
          <ReviewStatusBadge status={version.review_status} />
        )}
        {version.is_stable === false && (
          <span className="rounded-full bg-muted/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
            Pre-release
          </span>
        )}
        {version.size_bytes !== undefined && (
          <span className="text-xs text-muted-foreground">
            · {formatBytes(version.size_bytes)}
          </span>
        )}
      </header>
      {version.changelog ? (
        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/80">
          {version.changelog}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          No changelog for this version.
        </p>
      )}
    </li>
  )
}

export function AgentChangelog({ agent }: { agent: AgentDetail }) {
  const history =
    agent.versions.length > 0
      ? agent.versions
      : agent.latest_version
        ? [agent.latest_version]
        : []

  if (history.length === 0) {
    return (
      <p className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border/70 px-4 py-10 text-sm text-muted-foreground">
        No version published yet.
      </p>
    )
  }

  return (
    <section className="flex flex-col gap-4">
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <History aria-hidden className="size-4 text-primary" />
        {history.length} version{history.length === 1 ? "" : "s"}
      </p>
      <ol className="rounded-2xl border border-muted/30 p-5">
        {history.map((version, i) => (
          <VersionEntry
            key={version.version}
            version={version}
            latest={i === 0}
          />
        ))}
      </ol>
    </section>
  )
}
