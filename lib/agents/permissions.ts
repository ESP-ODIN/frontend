// Libellés des permissions d'un agent, communs au formulaire de publication et à la fiche agent.

import type { AgentPermissions } from "@/lib/agents/types"

const FILESYSTEM_LABELS: Record<AgentPermissions["filesystem"], string> = {
  none: "No filesystem access",
  "read-only": "Read-only filesystem",
  "read-write": "Read/write filesystem",
}

export function networkLabel(network: boolean): string {
  return network ? "Internet allowed" : "No internet access"
}

export function filesystemLabel(
  access: AgentPermissions["filesystem"]
): string {
  return FILESYSTEM_LABELS[access]
}

export function terminalLabel({
  access,
  commands,
}: AgentPermissions["terminal"]): string {
  if (access === "none") return "No terminal access"
  if (access === "full") return "Terminal: full access"
  const count = commands.length
  return `Terminal: ${count} allowed command${count !== 1 ? "s" : ""}`
}

export function envLabel(env: string[]): string {
  return `${env.length} env. variable${env.length !== 1 ? "s" : ""}`
}
