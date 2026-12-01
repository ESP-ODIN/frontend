// Panneau d'informations d'un agent (version, runtime, dates).

import type { Agent } from "@/lib/agents/types"
import { formatTimeAgo } from "@/lib/format/time-ago"
import { getRuntimeLabel } from "@/lib/publish/constants"
import { API_GAPS } from "@/lib/api/gaps"

import { AgentSidebarPanel } from "@/components/agent/detail/sidebar/panel"
import { Separator } from "@/components/ui/separator"
import { DevMark } from "@/components/dev/dev-mark"

type AgentInfoPanelProps = {
  agent: Agent
}

export function AgentInfoPanel({ agent }: AgentInfoPanelProps) {
  const rows = [
    {
      label: "Version",
      value: agent.version ?? "—",
      missing: API_GAPS.catalog.version,
    },
    { label: "Runtime", value: getRuntimeLabel(agent.runtime) },
    { label: "Updated", value: formatTimeAgo(agent.updated_at) },
    {
      label: "Published",
      value: agent.created_at
        ? new Date(agent.created_at).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })
        : "—",
    },
  ]

  return (
    <AgentSidebarPanel title="Information">
      <dl className="flex flex-col gap-3 [&>dd]:m-0">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col text-sm">
            <div className="flex items-center gap-4 text-sm">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="font-mono font-medium text-foreground">
                {row.value}
              </dd>
              {row.missing && <DevMark kind="missing" note={row.missing} />}
            </div>
            <Separator className="mt-2 mb-2" />
          </div>
        ))}
      </dl>
    </AgentSidebarPanel>
  )
}
