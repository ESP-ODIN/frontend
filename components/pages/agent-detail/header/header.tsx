// En-tête de la fiche agent : nom, version, créateur.

import type { AgentDetail } from "@/lib/agents/types"
import { formatTimeAgo } from "@/lib/format/time-ago"
import { API_GAPS } from "@/lib/api/gaps"

import { CreatorLink } from "@/components/shared/agent/creator-link"
import { FollowButton } from "@/components/shared/social/follow-button"
import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { Badge } from "@/components/ui/badge"
import { DevMark } from "@/components/dev/dev-mark"

type AgentHeaderProps = {
  agent: AgentDetail
  isLoggedIn: boolean
  viewerId?: string
}

export function AgentHeader({ agent, isLoggedIn, viewerId }: AgentHeaderProps) {
  return (
    <div className="flex items-start gap-4">
      <AgentIcon
        name={agent.name}
        className="size-12 shrink-0 text-lg sm:size-14 sm:text-xl"
      />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-mono text-2xl font-bold break-words text-foreground sm:text-3xl">
            {agent.name}
          </h1>
          <Badge variant="outline">{agent.version ?? "—"}</Badge>
          {!agent.version && (
            <DevMark kind="missing" note={API_GAPS.catalog.latestVersion} />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-muted-foreground">
          <CreatorLink agent={agent} />
          {viewerId !== agent.creator_id && (
            <FollowButton
              userId={agent.creator_id}
              isLoggedIn={isLoggedIn}
              size="compact"
            />
          )}
          <span>· updated {formatTimeAgo(agent.updated_at)}</span>
        </div>
        <p className="max-w-2xl text-foreground/80">{agent.description}</p>
      </div>
    </div>
  )
}
