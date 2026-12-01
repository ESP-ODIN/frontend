// Panneau des permissions demandées par l'agent.

import { Check, X } from "lucide-react"

import type { AgentDetail } from "@/lib/agents/types"
import { cn } from "@/lib/utils"
import { API_GAPS } from "@/lib/api/gaps"

import { AgentSidebarPanel } from "@/components/agent/detail/sidebar/panel"
import { Separator } from "@/components/ui/separator"
import { DevMark } from "@/components/dev/dev-mark"

type AgentPermissionsPanelProps = {
  agent: AgentDetail
}

export function AgentPermissionsPanel({ agent }: AgentPermissionsPanelProps) {
  return (
    <AgentSidebarPanel title="Permissions">
      {agent.permissions.length === 0 && (
        <p className="font-mono text-sm text-muted-foreground">
          — <DevMark kind="missing" note={API_GAPS.catalog.permissions} />
        </p>
      )}
      <ul className="flex flex-col gap-2.5">
        {agent.permissions.map((permission) => (
          <li key={permission.label} className="flex flex-col gap-2 text-sm">
            <div className="flex items-center gap-2 text-sm">
              {permission.granted ? (
                <Check className="size-4 text-emerald-600" />
              ) : (
                <X className="size-4 text-muted-foreground/50" />
              )}
              <span
                className={cn(
                  "font-mono",
                  permission.granted
                    ? "text-foreground"
                    : "text-muted-foreground/70"
                )}
              >
                {permission.label}
              </span>
            </div>
            <Separator className="mt-2 mb-2" />
          </li>
        ))}
      </ul>
    </AgentSidebarPanel>
  )
}
