// Panneau des permissions demandées par la dernière version de l'agent.

import {
  FolderLock,
  Globe,
  KeyRound,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react"

import {
  envLabel,
  filesystemLabel,
  networkLabel,
  terminalLabel,
} from "@/lib/agents/permissions"
import type { AgentDetail } from "@/lib/agents/types"
import { API_GAPS } from "@/lib/api/gaps"
import { cn } from "@/lib/utils"

import { AgentSidebarPanel } from "@/components/pages/agent-detail/sidebar/panel"
import { DevMark } from "@/components/dev/dev-mark"

function PermissionRow({
  icon: Icon,
  label,
  granted,
  details,
}: {
  icon: LucideIcon
  label: string
  granted: boolean
  details?: string[]
}) {
  return (
    <li className="flex flex-col gap-1.5">
      <span
        className={cn(
          "flex items-center gap-2 text-sm",
          granted ? "text-foreground" : "text-muted-foreground"
        )}
      >
        <Icon
          className={cn(
            "size-4 shrink-0",
            granted ? "text-primary" : "opacity-50"
          )}
        />
        {label}
      </span>
      {details && details.length > 0 && (
        <span className="flex flex-wrap gap-1 pl-6">
          {details.map((item) => (
            <code
              key={item}
              className="rounded-md bg-muted/15 px-1.5 py-0.5 font-mono text-[11px] text-foreground/80"
            >
              {item}
            </code>
          ))}
        </span>
      )}
    </li>
  )
}

export function AgentPermissionsPanel({ agent }: { agent: AgentDetail }) {
  const permissions = agent.latest_version?.permissions

  return (
    <AgentSidebarPanel title="Permissions">
      {permissions ? (
        <ul className="flex flex-col gap-3">
          <PermissionRow
            icon={Globe}
            label={networkLabel(permissions.network)}
            granted={permissions.network}
          />
          <PermissionRow
            icon={FolderLock}
            label={filesystemLabel(permissions.filesystem)}
            granted={permissions.filesystem !== "none"}
          />
          <PermissionRow
            icon={SquareTerminal}
            label={terminalLabel(permissions.terminal)}
            granted={permissions.terminal.access !== "none"}
            details={
              permissions.terminal.access === "restricted"
                ? permissions.terminal.commands
                : undefined
            }
          />
          <PermissionRow
            icon={KeyRound}
            label={envLabel(permissions.env)}
            granted={permissions.env.length > 0}
            details={permissions.env}
          />
        </ul>
      ) : (
        <p className="font-mono text-sm text-muted-foreground">
          — <DevMark kind="missing" note={API_GAPS.catalog.latestVersion} />
        </p>
      )}
    </AgentSidebarPanel>
  )
}
