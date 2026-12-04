// Colonne latérale de la fiche agent.

import type { AgentDetail } from "@/lib/agents/types"

import { AgentInfoPanel } from "@/components/pages/agent-detail/sidebar/info-panel"
import { AgentPermissionsPanel } from "@/components/pages/agent-detail/sidebar/permissions-panel"
import { AgentSimilarPanel } from "@/components/pages/agent-detail/sidebar/similar-panel"
import { ScrollReveal } from "@/components/shared/motion/scroll-reveal"

type AgentSidebarProps = {
  agent: AgentDetail
}

export function AgentSidebar({ agent }: AgentSidebarProps) {
  return (
    <div className="flex w-full flex-col gap-6 lg:w-72 lg:shrink-0">
      <ScrollReveal delay={0}>
        <AgentInfoPanel agent={agent} />
      </ScrollReveal>
      <ScrollReveal delay={60}>
        <AgentPermissionsPanel agent={agent} />
      </ScrollReveal>
      <ScrollReveal delay={120}>
        <AgentSimilarPanel agent={agent} />
      </ScrollReveal>
    </div>
  )
}
