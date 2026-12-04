// Ligne compacte d'un agent dans une liste.

import Link from "next/link"

import type { Agent } from "@/lib/agents/types"
import { cn } from "@/lib/utils"
import { agentHref } from "@/lib/navigation/routes"

import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { CreatorLink } from "@/components/shared/agent/creator-link"
import { AgentTypeBadge } from "@/components/shared/agent/agent-type-badge"
import { Button } from "@/components/ui/button"

type AgentListItemProps = {
  agent: Agent
  className?: string
  staticType?: boolean
}

export function AgentListItem({
  agent,
  className,
  staticType = false,
}: AgentListItemProps) {
  return (
    <div
      className={cn(
        "group group/agent flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-primary/5",
        className
      )}
    >
      <AgentIcon name={agent.name} />
      <div className="flex flex-1 flex-col">
        <p className="font-mono text-sm font-bold text-foreground">
          {agent.name}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CreatorLink agent={agent} />
          <AgentTypeBadge interactive={!staticType} type={agent.agent_type} />
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="rounded-full group-hover:border-primary/40 group-hover:text-primary"
        render={<Link href={agentHref(agent.id)} />}
      >
        Install
      </Button>
    </div>
  )
}
