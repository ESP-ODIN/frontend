// Onglet Overview de la fiche agent : le README.

import type { AgentDetail } from "@/lib/agents/types"

import { AgentReadme } from "@/components/pages/agent-detail/tabs/readme"

type AgentOverviewProps = {
  agent: AgentDetail
}

export function AgentOverview({ agent }: AgentOverviewProps) {
  if (!agent.readme) {
    return (
      <p className="rounded-xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
        This agent doesn&apos;t have a README yet.
      </p>
    )
  }

  return <AgentReadme markdown={agent.readme} />
}
