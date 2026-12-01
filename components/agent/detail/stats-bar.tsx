// Chiffres clés de la fiche agent.

import type { Agent } from "@/lib/agents/types"
import { formatCompactCount, formatOptionalCount } from "@/lib/format/count"
import { getRuntimeLabel } from "@/lib/publish/constants"
import { API_GAPS } from "@/lib/api/gaps"
import { formatSecurityScore } from "@/lib/agents/stats"

import { AgentRating } from "@/components/agent/agent-rating"
import { DevMark } from "@/components/dev/dev-mark"

type AgentStatsBarProps = {
  agent: Agent
}

export function AgentStatsBar({ agent }: AgentStatsBarProps) {
  const stats = [
    { label: "Installs", value: formatCompactCount(agent.downloads_count) },
    ...(agent.rating !== undefined
      ? [
          {
            label: "Rating",
            value: <AgentRating agent={agent} className="text-amber-400" />,
          },
        ]
      : []),
    {
      label: "Saves",
      value: formatOptionalCount(agent.saves_count),
      missing: API_GAPS.catalog.saves,
    },
    { label: "Runtime", value: getRuntimeLabel(agent.runtime) },
    {
      label: "Security",
      value: formatSecurityScore(agent.security_score),
      missing:
        agent.security_score === undefined
          ? API_GAPS.catalog.securityScore
          : undefined,
    },
  ]

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-4 border-t border-border/60 pt-6 sm:gap-x-10">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col gap-1">
          <p className="font-mono text-lg font-bold text-foreground">
            {stat.value}
          </p>
          <p className="text-xs text-muted-foreground">
            {stat.label}{" "}
            {stat.missing && <DevMark kind="missing" note={stat.missing} />}
          </p>
        </div>
      ))}
    </div>
  )
}
