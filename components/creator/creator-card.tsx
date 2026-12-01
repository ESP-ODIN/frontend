// Fiche d'un créateur dans l'annuaire, en carte ou en ligne.

import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  CalendarDays,
  Download,
} from "lucide-react"

import { creatorDisplayName, type CreatorSummary } from "@/lib/agents/creator"
import { formatCompactCount } from "@/lib/format/count"
import { cn } from "@/lib/utils"
import { creatorHref } from "@/lib/navigation/routes"
import { API_GAPS } from "@/lib/api/gaps"

import { AgentIcon } from "@/components/agent/agent-icon"
import { AgentTypeBadge } from "@/components/agent/agent-type-badge"
import { UserAvatar } from "@/components/community/user-avatar"
import { DevMark } from "@/components/dev/dev-mark"

const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']"
const CARD_FOCUS =
  "has-[a[data-card-link]:focus-visible]:ring-[3px] has-[a[data-card-link]:focus-visible]:ring-ring/50"

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

type CreatorCardProps = {
  creator: CreatorSummary
  className?: string
}

export function CreatorCard({ creator, className }: CreatorCardProps) {
  const handle = creatorDisplayName(creator)
  const { topAgent } = creator

  return (
    <article
      className={cn(
        "group relative flex flex-col gap-5 rounded-2xl border border-muted/40 bg-background-100 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 sm:p-6",
        CARD_FOCUS,
        className
      )}
    >
      <header className="flex items-start gap-3">
        <UserAvatar
          seed={creator.id}
          label={creator.name || handle}
          size="lg"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link
              href={creatorHref(creator.id)}
              data-card-link
              className={cn(
                "truncate font-mono text-base font-bold text-foreground",
                STRETCHED_LINK
              )}
            >
              {handle}
            </Link>
            {!creator.username && (
              <DevMark
                kind="missing"
                note={API_GAPS.catalog.creatorUsername}
                className="relative z-10"
              />
            )}
          </div>
          {creator.name && (
            <p className="truncate text-sm text-muted-foreground">
              {creator.name}
            </p>
          )}
        </div>
      </header>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          {
            icon: Boxes,
            label: creator.agentCount === 1 ? "Agent" : "Agents",
            value: String(creator.agentCount),
          },
          {
            icon: Download,
            label: "Installs",
            value: formatCompactCount(creator.installs),
          },
          {
            icon: CalendarDays,
            label: "Since",
            value: creator.firstPublishedAt
              ? monthFormatter.format(new Date(creator.firstPublishedAt))
              : "—",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center gap-0.5 rounded-lg bg-muted/10 px-2 py-2.5"
          >
            <dt className="flex items-center gap-1 text-[11px] tracking-wide text-muted-foreground uppercase">
              <stat.icon
                aria-hidden
                className="size-3 text-primary opacity-80"
              />
              {stat.label}
            </dt>
            <dd className="font-mono text-sm font-bold whitespace-nowrap text-foreground">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto flex flex-col gap-2">
        <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          Most installed agent
        </p>
        <Link
          href={`/agents/${topAgent.id}`}
          className="relative z-10 flex items-center gap-3 rounded-xl border border-muted/40 bg-background p-3 transition-colors hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <AgentIcon name={topAgent.name} className="size-9" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-mono text-sm font-bold text-foreground">
                {topAgent.name}
              </span>
              {topAgent.is_official_pick && (
                <BadgeCheck
                  role="img"
                  aria-label="Verified"
                  className="size-3.5 shrink-0 text-primary"
                />
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {topAgent.description || "No description"}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
              <Download aria-hidden className="size-3" />
              {formatCompactCount(topAgent.downloads_count)}
            </span>
            <AgentTypeBadge type={topAgent.agent_type} interactive={false} />
          </div>
        </Link>
      </div>

      <span
        aria-hidden
        className="flex items-center gap-1 self-end font-mono text-sm font-bold text-primary group-hover:underline"
      >
        view profile
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </article>
  )
}

export function CreatorListItem({ creator, className }: CreatorCardProps) {
  const handle = creatorDisplayName(creator)
  const { topAgent } = creator

  return (
    <li
      className={cn(
        "group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors hover:bg-muted/10 md:grid-cols-[minmax(0,1.2fr)_5rem_5rem_6rem_minmax(0,1.4fr)_1rem]",
        CARD_FOCUS,
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar
          seed={creator.id}
          label={creator.name || handle}
          size="md"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Link
              href={creatorHref(creator.id)}
              data-card-link
              className={cn(
                "truncate font-mono text-sm font-bold text-foreground",
                STRETCHED_LINK,
                "after:rounded-none"
              )}
            >
              {handle}
            </Link>
            {!creator.username && (
              <DevMark
                kind="missing"
                note={API_GAPS.catalog.creatorUsername}
                className="relative z-10"
              />
            )}
          </div>
          {creator.name && (
            <p className="truncate text-xs text-muted-foreground">
              {creator.name}
            </p>
          )}
          <p className="font-mono text-xs text-muted-foreground md:hidden">
            {creator.agentCount} agent{creator.agentCount === 1 ? "" : "s"} ·{" "}
            {formatCompactCount(creator.installs)} installs
          </p>
        </div>
      </div>

      <span className="hidden font-mono text-sm text-foreground md:block">
        {creator.agentCount}
      </span>
      <span className="hidden font-mono text-sm text-foreground md:block">
        {formatCompactCount(creator.installs)}
      </span>
      <span className="hidden text-sm whitespace-nowrap text-muted-foreground md:block">
        {creator.firstPublishedAt
          ? monthFormatter.format(new Date(creator.firstPublishedAt))
          : "—"}
      </span>

      <Link
        href={`/agents/${topAgent.id}`}
        className="relative z-10 col-span-2 flex min-w-0 items-center gap-2 rounded-lg border border-muted/40 bg-background px-2.5 py-1.5 transition-colors hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none md:col-span-1"
      >
        <AgentIcon name={topAgent.name} className="size-6 rounded-md" />
        <span className="truncate font-mono text-xs font-bold text-foreground">
          {topAgent.name}
        </span>
        {topAgent.is_official_pick && (
          <BadgeCheck
            role="img"
            aria-label="Verified"
            className="size-3.5 shrink-0 text-primary"
          />
        )}
        <span className="ml-auto flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground">
          <Download aria-hidden className="size-3" />
          {formatCompactCount(topAgent.downloads_count)}
        </span>
      </Link>

      <ArrowRight
        aria-hidden
        className="col-start-2 row-start-1 size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary md:col-start-auto md:row-start-auto"
      />
    </li>
  )
}
