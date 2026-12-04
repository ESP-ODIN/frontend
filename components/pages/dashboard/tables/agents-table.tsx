// Tableau des agents du dashboard créateur.

import Link from "next/link"
import { GitBranchPlus, ShieldCheck, Star } from "lucide-react"

import { averageRating, sliceRange, sumBy } from "@/lib/dashboard/analytics"
import type { AgentAnalytics } from "@/lib/dashboard/types"
import { formatTimeAgo } from "@/lib/format/time-ago"
import { getRuntimeLabel } from "@/lib/publish/constants"
import { API_GAPS } from "@/lib/api/gaps"
import { agentHref, newVersionHref } from "@/lib/navigation/routes"
import { formatSecurityScore } from "@/lib/agents/stats"

import { AgentIcon } from "@/components/shared/agent/agent-icon"
import { AgentTypeBadge } from "@/components/shared/agent/agent-type-badge"
import { formatNumber } from "@/components/pages/dashboard/charts/chart-types"
import { DevMark } from "@/components/dev/dev-mark"

type AgentsTableProps = {
  analytics: AgentAnalytics[]
  rangeDays: number
  colors: Record<string, string>
}

export function AgentsTable({
  analytics,
  rangeDays,
  colors,
}: AgentsTableProps) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-muted/40 bg-background-100 p-5">
      <div>
        <h2 className="font-semibold text-foreground">Your agents</h2>
        <p className="text-sm text-muted-foreground">
          Everything you published, with its numbers over the last {rangeDays}{" "}
          days.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-3xl text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="pb-2 font-medium">
                Agent
              </th>
              <th scope="col" className="pb-2 font-medium">
                Runtime
              </th>
              <th scope="col" className="pb-2 text-right font-medium">
                All-time installs
              </th>
              <th scope="col" className="pb-2 text-right font-medium">
                Installs ({rangeDays}d){" "}
                <DevMark kind="mock" note={API_GAPS.analytics.installs} />
              </th>
              <th scope="col" className="pb-2 text-right font-medium">
                Reviews ({rangeDays}d){" "}
                <DevMark kind="mock" note={API_GAPS.analytics.reviews} />
              </th>
              <th scope="col" className="pb-2 text-right font-medium">
                Errors ({rangeDays}d){" "}
                <DevMark kind="mock" note={API_GAPS.analytics.errors} />
              </th>
              <th scope="col" className="pb-2 pl-4 font-medium">
                Security{" "}
                <DevMark kind="missing" note={API_GAPS.catalog.securityScore} />
              </th>
              <th scope="col" className="pb-2 text-right font-medium">
                Updated
              </th>
              <th scope="col" className="pb-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {analytics.map(({ agent, daily }) => {
              const period = sliceRange(daily, rangeDays)
              const reviews = sumBy(period, "reviews")
              const rating = averageRating(reviews, sumBy(period, "stars"))
              return (
                <tr key={agent.id} className="border-t border-muted/20">
                  <td className="py-3 pr-4">
                    <Link
                      href={agentHref(agent.id)}
                      className="group/agent flex items-center gap-3"
                    >
                      <span
                        aria-hidden
                        className="h-6 w-0.5 shrink-0 rounded-full"
                        style={{ background: colors[agent.id] }}
                      />
                      <AgentIcon name={agent.name} className="size-8 text-xs" />
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-mono text-sm font-bold text-foreground group-hover/agent:underline">
                          {agent.name}
                        </span>
                        <AgentTypeBadge type={agent.agent_type} />
                      </span>
                    </Link>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">
                    {getRuntimeLabel(agent.runtime)}
                  </td>
                  <td className="py-3 text-right text-foreground">
                    {formatNumber(agent.downloads_count)}
                  </td>
                  <td className="py-3 text-right text-foreground">
                    {formatNumber(sumBy(period, "installs"))}
                  </td>
                  <td className="py-3 text-right text-foreground">
                    <span className="inline-flex items-center gap-1">
                      {formatNumber(reviews)}
                      {rating !== null && (
                        <span className="inline-flex items-center gap-0.5 text-muted-foreground">
                          ·{" "}
                          <Star
                            aria-hidden
                            className="size-3 fill-amber-400 text-amber-400"
                          />
                          {rating.toFixed(1)}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="py-3 text-right text-foreground">
                    {formatNumber(sumBy(period, "errors"))}
                  </td>
                  <td className="py-3 pl-4">
                    <span
                      className={
                        agent.security_score === undefined
                          ? "text-xs text-muted-foreground"
                          : "inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                      }
                    >
                      {agent.security_score !== undefined && (
                        <ShieldCheck aria-hidden className="size-3.5" />
                      )}
                      {formatSecurityScore(agent.security_score)}
                    </span>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap text-muted-foreground">
                    {formatTimeAgo(agent.updated_at)}
                  </td>
                  <td className="py-3 pl-4 text-right">
                    <Link
                      href={newVersionHref(agent.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-muted/40 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <GitBranchPlus aria-hidden className="size-3.5" />
                      New version
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
