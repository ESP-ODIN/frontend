// Résumé des permissions demandées.

import { FolderLock, Globe, KeyRound, SquareTerminal } from "lucide-react"

import {
  envLabel,
  filesystemLabel,
  networkLabel,
  terminalLabel,
} from "@/lib/agents/permissions"
import type { PermissionsSection } from "@/lib/publish/types"

import { Badge } from "@/components/ui/badge"

export function PermissionSummary({
  permissions,
}: {
  permissions: PermissionsSection
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge
        variant={permissions.network ? "primary" : "muted"}
        className="gap-1.5"
      >
        <Globe className="size-3" />
        {networkLabel(permissions.network)}
      </Badge>
      <Badge
        variant={permissions.filesystem !== "none" ? "primary" : "muted"}
        className="gap-1.5"
      >
        <FolderLock className="size-3" />
        {filesystemLabel(permissions.filesystem)}
      </Badge>
      <Badge
        variant={permissions.terminal.access !== "none" ? "primary" : "muted"}
        className="gap-1.5"
      >
        <SquareTerminal className="size-3" />
        {terminalLabel(permissions.terminal)}
      </Badge>
      <Badge
        variant={permissions.env.length > 0 ? "primary" : "muted"}
        className="gap-1.5"
      >
        <KeyRound className="size-3" />
        {envLabel(permissions.env)}
      </Badge>
    </div>
  )
}
