// Carte d'un agent intégrée dans un post qui le partage ou le cite.

import Link from "next/link"
import { ArrowUpRight, Download } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { formatCompactCount } from "@/lib/format/count"
import { agentHref } from "@/lib/navigation/routes"

import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { AgentTypeBadge } from "@/components/shared/agent/agent-type-badge"

export function AgentEmbed({ agent }: { agent: Agent }) {
  return (
    <Link
      href={agentHref(agent.id)}
      className="group/embed flex items-center gap-3 rounded-xl border border-muted/30 bg-muted/5 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
    >
      <AgentIcon name={agent.name} className="size-11 shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="truncate font-mono text-sm font-bold text-foreground">
            {agent.name}
          </span>
          <AgentTypeBadge type={agent.agent_type} />
        </span>
        {agent.description && (
          <span className="line-clamp-1 text-xs text-muted-foreground">
            {agent.description}
          </span>
        )}
        <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
          <Download className="size-3" />
          {formatCompactCount(agent.downloads_count)} installs
        </span>
      </span>
      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/embed:translate-x-0.5 group-hover/embed:-translate-y-0.5 group-hover/embed:text-primary" />
    </Link>
  )
}
