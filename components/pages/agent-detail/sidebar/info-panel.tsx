// Panneau d'informations d'un agent : sa dernière version, son runtime et ses dates.

import type { AgentDetail } from "@/lib/agents/types"
import { versionSource } from "@/lib/agents/source"
import { formatBytes } from "@/lib/format/bytes"
import { formatTimeAgo } from "@/lib/format/time-ago"
import { getRuntimeLabel } from "@/lib/publish/constants"

import { ManifestDialog } from "@/components/pages/agent-detail/sidebar/manifest-dialog"
import { AgentSidebarPanel } from "@/components/pages/agent-detail/sidebar/panel"
import { Separator } from "@/components/ui/separator"

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
})

export function AgentInfoPanel({ agent }: { agent: AgentDetail }) {
  const latest = agent.latest_version
  const source = versionSource(latest?.repo_link, latest?.subdir)
  const runtime = getRuntimeLabel(agent.runtime)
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
    {
      label: "Runtime",
      value: agent.runtime_version
        ? `${runtime} ${agent.runtime_version}`
        : runtime,
    },
    ...(source
      ? [
          { label: "Repository", value: source.repoUrl, href: source.repoUrl },
          {
            label: "Source",
            value: `${latest?.subdir ? `${latest.subdir} @ ` : ""}${source.commit.slice(0, 7)}`,
            href: source.treeUrl,
          },
        ]
      : []),
    { label: "Updated", value: formatTimeAgo(agent.updated_at) },
  ]

  return (
    <AgentSidebarPanel title="Information">
      {!latest && (
        <p className="-mt-1 mb-3 text-xs text-muted-foreground">
          No version published yet.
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
          manifest={latest.manifest_toml ?? latest.manifest_json!}
          language={latest.manifest_toml ? "toml" : "json"}
          version={latest.version}
        />
      )}
    </AgentSidebarPanel>
  )
}
