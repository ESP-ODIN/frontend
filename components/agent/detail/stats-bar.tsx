// Chiffres clés de la fiche agent.

import type { Agent } from "@/lib/agents/types"
import { formatCompactCount, formatOptionalCount } from "@/lib/format/count"
import { getRuntimeLabel } from "@/lib/publish/constants"
import { API_GAPS } from "@/lib/api/gaps"

import { DevMark } from "@/components/dev/dev-mark"

type AgentStatsBarProps = {
  agent: Agent
}

export function AgentStatsBar({ agent }: AgentStatsBarProps) {
  const stats = [
    { label: "Installs", value: formatCompactCount(agent.downloads_count) },
    {
      label: "Likes",
      value: formatOptionalCount(agent.likes_count),
      missing: API_GAPS.catalog.likes,
    },
    {
      label: "Saves",
      value: formatOptionalCount(agent.saves_count),
      missing: API_GAPS.catalog.saves,
    },
    { label: "Runtime", value: getRuntimeLabel(agent.runtime) },
    {
      label: "Security",
      value: agent.secure ? "Verified" : "Not verified",
      missing: API_GAPS.catalog.secure,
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
