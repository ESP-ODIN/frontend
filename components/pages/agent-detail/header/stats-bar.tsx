// Chiffres clés de la fiche agent.

import type { AgentDetail } from "@/lib/agents/types"
import { formatCompactCount } from "@/lib/format/count"
import { getRuntimeLabel } from "@/lib/publish/constants"

import { AgentRating } from "@/components/shared/agent/agent-rating"

type AgentStatsBarProps = {
  agent: AgentDetail
}

// Résultat de la dernière analyse de sécurité (GET /agents/{id}/security).
function securityLabel(agent: AgentDetail): string {
  const { security } = agent
  if (security?.secure || agent.secure)
    return security?.riskLevel ? `Passed · ${security.riskLevel}` : "Passed"
  if (security?.reviewStatus === "rejected") return "Rejected"
  if (security?.reviewStatus === "pending_review" || security?.status)
    return "In review"
  return "—"
}

export function AgentStatsBar({ agent }: AgentStatsBarProps) {
  const runtime = getRuntimeLabel(agent.runtime)
  const stats = [
    { label: "Installs", value: formatCompactCount(agent.downloads_count) },
    { label: "Rating", value: <AgentRating agent={agent} /> },
    {
      label: "Runtime",
      value: agent.runtime_version
        ? `${runtime} ${agent.runtime_version}`
        : runtime,
    },
    { label: "Security", value: securityLabel(agent) },
  ]

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-4 border-t border-border/60 pt-6 sm:gap-x-10">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col gap-1">
          <p className="font-mono text-lg font-bold text-foreground">
            {stat.value}
          </p>
          <p className="text-xs text-muted-foreground">{stat.label}</p>
        </div>
      ))}
    </div>
  )
}
