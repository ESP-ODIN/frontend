// Panneau d'informations d'un agent : sa dernière version, son runtime et ses dates.

import type { AgentDetail } from "@/lib/agents/types"
import { API_GAPS } from "@/lib/api/gaps"
import { formatBytes } from "@/lib/format/bytes"
import { formatTimeAgo } from "@/lib/format/time-ago"
import { getRuntimeLabel } from "@/lib/publish/constants"

import { ManifestDialog } from "@/components/pages/agent-detail/sidebar/manifest-dialog"
import { AgentSidebarPanel } from "@/components/pages/agent-detail/sidebar/panel"
import { DevMark } from "@/components/dev/dev-mark"
import { Separator } from "@/components/ui/separator"

function prettyJson(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    return raw
  }
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

export function AgentInfoPanel({ agent }: { agent: AgentDetail }) {
  const latest = agent.latest_version
  const rows: { label: string; value: string; href?: string }[] = [
    { label: "Version", value: latest?.version ?? "—" },
    {
      label: "Released",
      value: latest?.published_at
        ? dateFormatter.format(new Date(latest.published_at))
        : "—",
    },
    {
      label: "Size",
      value:
        latest?.size_bytes !== undefined ? formatBytes(latest.size_bytes) : "—",
    },
    { label: "Runtime", value: getRuntimeLabel(agent.runtime) },
    ...(latest?.repo_link
      ? [
          {
            label: "Repository",
            value: latest.repo_link,
            href: latest.repo_link,
          },
        ]
      : []),
    { label: "Updated", value: formatTimeAgo(agent.updated_at) },
  ]

  return (
    <AgentSidebarPanel title="Information">
      {!latest && (
        <p className="-mt-1 mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <DevMark kind="missing" note={API_GAPS.catalog.latestVersion} />
          Latest version details aren&apos;t available yet.
        </p>
      )}
      <dl className="flex flex-col gap-3 [&>dd]:m-0">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col text-sm">
            <div className="flex items-center gap-4 text-sm">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="min-w-0 truncate font-mono font-medium text-foreground">
                {row.href ? (
                  <a
                    href={row.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-primary hover:underline"
                  >
                    {row.value.replace(/^https?:\/\/(www\.)?/, "")}
                  </a>
                ) : (
                  row.value
                )}
              </dd>
            </div>
            <Separator className="mt-2 mb-2" />
          </div>
        ))}
      </dl>
      {(latest?.manifest_toml || latest?.manifest_json) && (
        <ManifestDialog
          manifest={latest.manifest_toml ?? prettyJson(latest.manifest_json!)}
          language={latest.manifest_toml ? "toml" : "json"}
          version={latest.version}
        />
      )}
    </AgentSidebarPanel>
  )
}
