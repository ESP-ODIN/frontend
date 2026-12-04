// Carte d'un agent dans les grilles de la marketplace.

import Link from "next/link"
import { ArrowRight, Bookmark, Download } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatCompactCount, formatOptionalCount } from "@/lib/format/count"
import { limitTags } from "@/lib/agents/tags"
import type { Agent } from "@/lib/agents/types"
import { agentHref } from "@/lib/navigation/routes"

import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { AgentTypeBadge } from "@/components/shared/agent/agent-type-badge"
import { CreatorLink } from "@/components/shared/agent/creator-link"
import { Badge } from "@/components/ui/badge"
import { SpotlightPanel } from "@/components/shared/motion/spotlight-panel"
import { AgentRating } from "@/components/shared/agent/agent-rating"

const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
const CARD_FOCUS =
  "has-[a[data-card-link]:focus-visible]:ring-[3px] has-[a[data-card-link]:focus-visible]:ring-ring/50"

function VersionBadge({
  version,
  className,
}: {
  version?: string
  className?: string
}) {
  if (!version) return null
  return (
    <Badge
      variant="primary"
      size="sm"
      title={`Latest version ${version}`}
      className={cn("shrink-0", className)}
    >
      v{version.replace(/^v/i, "")}
    </Badge>
  )
}

type AgentCardProps = {
  agent: Agent
  className?: string
  staticType?: boolean
}

export function AgentCard({
  agent,
  className,
  staticType = false,
}: AgentCardProps) {
  const href = agentHref(agent.id)

  return (
    <>
      <div
        className={cn(
          "group group/agent relative flex items-center gap-3 rounded-xl border border-muted/40 bg-background-100 p-3 transition-colors active:bg-muted/10 sm:hidden",
          CARD_FOCUS,
          className
        )}
      >
        <AgentIcon name={agent.name} className="size-10 shrink-0 text-sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link
              href={href}
              data-card-link
              className={cn(
                "truncate font-mono text-sm font-bold text-foreground",
                STRETCHED_LINK
              )}
            >
              {agent.name}
            </Link>
            <VersionBadge version={agent.version} />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <CreatorLink agent={agent} />
            <AgentTypeBadge interactive={!staticType} type={agent.agent_type} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          <AgentRating agent={agent} />
          <span className="flex items-center gap-1" title="Saves">
            <Bookmark className="size-3" />
            {formatOptionalCount(agent.saves_count, "0")}
          </span>
        </div>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </div>

      <SpotlightPanel
        className={cn("hidden h-full rounded-xl sm:block", className)}
      >
        <div
          className={cn(
            "group group/agent relative flex h-full flex-col gap-4 rounded-xl border border-muted/40 bg-background-100 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5",
            CARD_FOCUS
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <AgentIcon name={agent.name} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Link
                    href={href}
                    data-card-link
                    title={agent.name}
                    className={cn(
                      "truncate font-mono text-base font-bold text-foreground",
                      STRETCHED_LINK
                    )}
                  >
                    {agent.name}
                  </Link>
                </div>
                <CreatorLink
                  agent={agent}
                  className="flex text-sm text-muted-foreground"
                />
              </div>
            </div>
            <VersionBadge version={agent.version} className="mt-1" />
          </div>

          <p
            title={agent.description}
            className="line-clamp-2 min-h-[2lh] text-muted-foreground"
          >
            {agent.description}
          </p>

          <div className="flex items-start gap-2">
            {/* Une seule ligne de tags : ceux qui ne tiennent pas passent à la
                ligne suivante, masquée, pour garder des cartes de même hauteur. */}
            <div className="flex h-6 min-w-0 flex-1 flex-wrap gap-2 overflow-hidden">
              {agent.tags?.length ? (
                limitTags(agent.tags).map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))
              ) : (
                <span className="text-sm leading-6 text-muted-foreground">
                  —
                </span>
              )}
            </div>
            <AgentTypeBadge
              interactive={!staticType}
              type={agent.agent_type}
              className="shrink-0 self-center"
            />
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-muted/40 pt-4">
            <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
              <AgentRating agent={agent} />
              <span className="flex items-center gap-1" title="Saves">
                <Bookmark className="size-3.5" />
                {formatOptionalCount(agent.saves_count, "0")}
              </span>
              <span className="flex items-center gap-1">
                <Download className="size-3.5" />
                {formatCompactCount(agent.downloads_count)}
              </span>
            </div>
            <span
              aria-hidden
              className="flex items-center gap-1 font-mono text-sm font-bold text-primary group-hover:underline"
            >
              install
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </SpotlightPanel>
    </>
  )
}
