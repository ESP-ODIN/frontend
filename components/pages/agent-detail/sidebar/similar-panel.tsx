// Panneau des agents similaires.

import Link from "next/link"
import { ChevronRight } from "lucide-react"

import type { Agent } from "@/lib/agents/types"
import { getMarketplaceAgents } from "@/lib/api/catalog/agents"
import { findSimilarAgents } from "@/lib/agents/similar"
import { agentHref } from "@/lib/navigation/routes"

import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { AgentTypeBadge } from "@/components/shared/agent/agent-type-badge"
import { AgentSidebarPanel } from "@/components/pages/agent-detail/sidebar/panel"
import { AgentRating } from "@/components/shared/agent/agent-rating"

type AgentSimilarPanelProps = {
  agent: Agent
}

export async function AgentSimilarPanel({ agent }: AgentSimilarPanelProps) {
  const similar = findSimilarAgents(agent, await getMarketplaceAgents())

  if (similar.length === 0) return null

  return (
    <AgentSidebarPanel title="Similar agents">
      <ul className="flex flex-col gap-3">
        {similar.map((agent) => (
          <li key={agent.id}>
            <Link
              href={agentHref(agent.id)}
              className="group group/agent -mx-1 flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-accent/50"
            >
              <AgentIcon name={agent.name} className="size-8 text-xs" />
              <div className="flex-1">
                <p className="font-mono text-sm font-bold text-foreground">
                  {agent.name}
                </p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <AgentRating agent={agent} />
                  <AgentTypeBadge type={agent.agent_type} />
                </p>
              </div>
              <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </AgentSidebarPanel>
  )
}
