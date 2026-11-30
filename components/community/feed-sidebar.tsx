"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { cn } from "@/lib/utils"
import {
  creatorDisplayName,
  creatorHref,
  type Creator,
} from "@/lib/agents/creator"
import { formatCompactCount } from "@/lib/format/count"
import { formatTimeAgo } from "@/lib/format/time-ago"
import {
  formatShare,
  type TagStat,
  type TrendDirection,
} from "@/lib/social/feed"
import { AgentIcon } from "@/components/agent/agent-icon"
import { FollowCreatorButton } from "@/components/creator/follow-creator-button"
import { UserAvatar } from "@/components/community/user-avatar"

const TRENDS: Record<
  TrendDirection,
  { icon: typeof ArrowRight; className: string; label: string }
> = {
  up: {
    icon: ArrowUpRight,
    className: "text-emerald-600 dark:text-emerald-400",
    label: "Trending up",
  },
  down: {
    icon: ArrowDownRight,
    className: "text-rose-500",
    label: "Trending down",
  },
  flat: {
    icon: ArrowRight,
    className: "text-muted-foreground",
    label: "Stable",
  },
}

/** Flèche de tendance : 7 derniers jours comparés aux 7 précédents (détail au survol). */
function TrendArrow({
  stat,
  className,
}: {
  stat: TagStat
  className?: string
}) {
  const { icon: Icon, className: color, label } = TRENDS[stat.trend]
  return (
    <Icon
      role="img"
      aria-label={label}
      className={cn("size-3.5 shrink-0", color, className)}
    >
      <title>{`${label}: ${stat.recent} post${stat.recent === 1 ? "" : "s"} this week, ${stat.previous} the week before`}</title>
    </Icon>
  )
}

/** Pastille de classement : libellé, part des posts et flèche de tendance. Un clic filtre le feed. */
function StatChip({
  stat,
  label,
  icon,
  title,
  active,
  onClick,
}: {
  stat: TagStat
  label: string
  icon?: ReactNode
  title?: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={title}
      onClick={onClick}
      className={cn(
        "group inline-flex items-center gap-1 rounded-full border py-1 pr-1.5 font-mono text-[11px] transition-all active:scale-95",
        icon ? "pl-1" : "pl-2.5",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-muted/30 text-foreground/70 hover:border-primary/40 hover:text-primary"
      )}
    >
      {icon}
      {label}
      <span
        className={cn(
          "text-[10px] tabular-nums",
          active ? "text-primary-foreground/70" : "text-muted-foreground"
        )}
      >
        {formatShare(stat.share)}
      </span>
      <TrendArrow
        stat={stat}
        className={cn("size-3", active && "text-primary-foreground")}
      />
    </button>
  )
}

function Panel({
  title,
  hint,
  children,
  className,
}: {
  title: string
  /** Précision affichée à droite du titre (période, base du calcul…). */
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-muted/30 bg-background-100 p-4",
        className
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          {title}
        </h2>
        {hint && (
          <span className="text-[10px] text-muted-foreground/70">{hint}</span>
        )}
      </div>
      {children}
    </section>
  )
}

type FeedSidebarProps = {
  newAgents: Agent[]
  suggestedCreators: Creator[]
  /** Top 20 des hashtags des posts chargés (part des posts + tendance). */
  trendingTags: TagStat[]
  /** Top 5 des agents cités en hashtag dans les posts chargés. */
  discussedAgents: (TagStat & { agent: Agent })[]
  activeTag: string | null
  onTagClick: (tag: string) => void
  isLoggedIn: boolean
  /** Appelé après un clic sur Suivre : le feed se recharge avec ce créateur. */
  onFollowChange: () => void
}

export function FeedSidebar({
  newAgents,
  suggestedCreators,
  trendingTags,
  discussedAgents,
  activeTag,
  onTagClick,
  isLoggedIn,
  onFollowChange,
}: FeedSidebarProps) {
  return (
    <aside className="flex flex-col gap-4">
      {trendingTags.length > 0 && (
        <Panel title="Trending tags" hint="% of posts · 7d trend">
          <div className="flex flex-wrap gap-1.5">
            {trendingTags.map((stat) => (
              <StatChip
                key={stat.tag}
                stat={stat}
                label={`#${stat.tag}`}
                active={activeTag === stat.tag}
                onClick={() => onTagClick(stat.tag)}
              />
            ))}
          </div>
        </Panel>
      )}

      <Panel title="Most mentioned agents" hint="% of posts · 7d trend">
        {discussedAgents.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No agent mentioned yet. Tag an agent in a post to see it here.
          </p>
        ) : (
          <ol className="flex flex-col">
            {discussedAgents.map((stat, i) => {
              const active = activeTag === stat.tag
              return (
                <li key={stat.agent.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onTagClick(stat.tag)}
                    title={`Show posts mentioning ${stat.agent.name}`}
                    className="group flex w-full items-center gap-3 rounded-lg py-1.5 text-left transition-colors"
                  >
                    <span className="w-3 font-mono text-[11px] text-muted-foreground">
                      {i + 1}
                    </span>
                    <AgentIcon
                      name={stat.agent.name}
                      className="size-7 rounded-lg"
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate font-mono text-sm transition-colors group-hover:text-primary",
                        active ? "text-primary" : "text-foreground"
                      )}
                    >
                      {stat.agent.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                      {formatShare(stat.share)}
                      <TrendArrow stat={stat} className="size-3" />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </Panel>

      {suggestedCreators.length > 0 && (
        <Panel title="Creators to follow">
          <ul
            className="flex flex-col divide-y divide-muted/20"
            onClickCapture={() => setTimeout(onFollowChange, 60)}
          >
            {suggestedCreators.map((creator) => {
              const label = creator.name || creatorDisplayName(creator)
              return (
                <li
                  key={creator.id}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <Link
                    href={creatorHref(creator.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5"
                  >
                    <UserAvatar seed={creator.id} label={label} />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold text-foreground hover:text-primary">
                        {label}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {creator.agentCount} agent
                        {creator.agentCount === 1 ? "" : "s"} ·{" "}
                        {formatCompactCount(creator.installs)} installs
                      </span>
                    </span>
                  </Link>
                  <FollowCreatorButton
                    creatorId={creator.id}
                    isLoggedIn={isLoggedIn}
                    size="compact"
                  />
                </li>
              )
            })}
          </ul>
        </Panel>
      )}

      {newAgents.length > 0 && (
        <Panel title="New this week">
          <ul className="flex flex-col">
            {newAgents.map((agent) => (
              <li key={agent.id}>
                <Link
                  href={`/agents/${agent.id}`}
                  className="group flex items-center justify-between gap-2 rounded-lg py-1.5"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-mono text-sm text-foreground">
                      {agent.name}
                    </span>
                    {agent.created_at && (
                      <span className="text-[11px] text-muted-foreground">
                        {formatTimeAgo(agent.created_at)}
                      </span>
                    )}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-xs text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    install <ArrowUpRight className="size-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <p className="flex items-center gap-1.5 px-2 text-[11px] text-muted-foreground">
        <TrendingUp className="size-3 shrink-0" /> Tag and mention rankings are
        computed from the posts in your feed.
      </p>
    </aside>
  )
}
